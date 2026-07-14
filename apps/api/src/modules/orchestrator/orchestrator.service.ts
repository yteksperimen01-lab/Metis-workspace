import { Injectable } from '@nestjs/common';
import { Agent, AgentLevel, Task } from '@metis/shared';
import { AgentsService } from '../agents/agents.service';
import { ApprovalsService } from '../approvals/approvals.module';
import { DepartmentsService } from '../departments/departments.module';
import { LlmService } from '../llm/llm.module';
import { TasksService } from '../tasks/tasks.service';

export interface DelegationResult {
  task: Task;
  chain: Array<{ agentId: string; name: string; level: AgentLevel }>;
  approvalId: string | null;
}

const DEPARTMENT_HINTS: Record<string, string[]> = {
  marketing: ['campaign', 'content', 'copy', 'social', 'brand', 'research', 'seo', 'post', 'blog'],
  sales: ['lead', 'outreach', 'deal', 'pipeline', 'prospect', 'follow-up', 'meeting', 'crm'],
};

/**
 * Level-1 orchestrator. Implements the hierarchical delegation loop:
 *
 *   goal → CEO (orchestrator) → department manager → specialist → execution
 *        → review → human approval (when required) → completed
 *
 * Execution is simulated through the LLM gateway in the alpha; the chain,
 * state machine and approval gates are the real thing.
 */
@Injectable()
export class OrchestratorService {
  constructor(
    private readonly agents: AgentsService,
    private readonly tasks: TasksService,
    private readonly approvals: ApprovalsService,
    private readonly departments: DepartmentsService,
    private readonly llm: LlmService,
  ) {}

  /** Route a goal to the department whose vocabulary matches best. */
  routeDepartment(workspaceId: string, goal: string): string {
    const text = goal.toLowerCase();
    let best: { key: string; score: number } = { key: 'executive', score: 0 };
    for (const [key, hints] of Object.entries(DEPARTMENT_HINTS)) {
      const dept = this.departments.list(workspaceId).find((d) => d.key === key);
      if (!dept?.enabled) continue;
      const score = hints.filter((h) => text.includes(h)).length;
      if (score > best.score) best = { key, score };
    }
    return best.key;
  }

  /** Pick the specialist under a manager whose skills best match the goal. */
  private pickSpecialist(workspaceId: string, managerId: string, goal: string): Agent | null {
    const text = goal.toLowerCase();
    const reports = this.agents
      .reportsOf(workspaceId, managerId)
      .filter((a) => a.level === AgentLevel.Specialist);
    if (reports.length === 0) return null;

    let best = reports[0];
    let bestScore = -1;
    for (const candidate of reports) {
      const score = candidate.skills.filter((s) =>
        s.split(' ').some((word) => word.length > 3 && text.includes(word)),
      ).length;
      if (score > bestScore) {
        best = candidate;
        bestScore = score;
      }
    }
    return best;
  }

  async delegate(workspaceId: string, goal: string, createdBy = 'user'): Promise<DelegationResult> {
    const ceo = this.agents
      .list(workspaceId)
      .find((a) => a.level === AgentLevel.Orchestrator);
    const chain: DelegationResult['chain'] = [];

    let task = this.tasks.create(workspaceId, {
      title: goal.length > 80 ? `${goal.slice(0, 77)}...` : goal,
      description: goal,
      createdBy,
    });

    // CEO plans and routes the goal to a department.
    task = this.tasks.transition(workspaceId, task.id, 'planning', ceo?.id ?? null);
    if (ceo) chain.push({ agentId: ceo.id, name: ceo.name, level: ceo.level });

    const departmentKey = this.routeDepartment(workspaceId, goal);
    task = this.tasks.setDepartment(workspaceId, task.id, departmentKey);

    // Department manager receives the task and picks a specialist.
    const department = this.departments.get(workspaceId, departmentKey);
    const manager = this.agents.get(workspaceId, department.managerId);
    chain.push({ agentId: manager.id, name: manager.name, level: manager.level });

    const specialist = this.pickSpecialist(workspaceId, manager.id, goal) ?? manager;
    if (specialist.id !== manager.id) {
      chain.push({ agentId: specialist.id, name: specialist.name, level: specialist.level });
    }

    task = this.tasks.assign(workspaceId, task.id, specialist.id, manager.id);
    task = this.tasks.transition(workspaceId, task.id, 'executing', specialist.id);
    this.agents.setStatus(workspaceId, specialist.id, 'busy');

    // Specialist executes through the LLM gateway.
    const completion = await this.llm.complete({
      provider: specialist.llm.provider,
      model: specialist.llm.model,
      temperature: specialist.llm.temperature,
      system: `You are ${specialist.name}: ${specialist.role}`,
      prompt: goal,
    });
    task = this.tasks.setResult(workspaceId, task.id, completion.content);

    // Reviewer checks the output before it leaves the system.
    const reviewer = this.agents
      .list(workspaceId)
      .find((a) => a.level === AgentLevel.Reviewer);
    task = this.tasks.transition(workspaceId, task.id, 'reviewing', reviewer?.id ?? null);
    if (reviewer) chain.push({ agentId: reviewer.id, name: reviewer.name, level: reviewer.level });

    // Human approval gate for agents whose output has side effects.
    let approvalId: string | null = null;
    if (specialist.approvalRequired) {
      const approval = this.approvals.request(
        workspaceId,
        task.id,
        specialist.id,
        `Output of ${specialist.name} requires human approval before delivery`,
      );
      approvalId = approval.id;
      task = this.tasks.get(workspaceId, task.id);
    } else {
      task = this.tasks.transition(workspaceId, task.id, 'completed', reviewer?.id ?? null);
    }
    this.agents.setStatus(workspaceId, specialist.id, 'idle');

    return { task, chain, approvalId };
  }
}
