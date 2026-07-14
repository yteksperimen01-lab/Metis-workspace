'use client';

import { AgentLevel } from '@metis/shared';
import { Card, PageHeader } from '../../components/ui';
import { agentName, useMetisStore } from '../../lib/store';

const LEVEL_LABEL: Record<AgentLevel, string> = {
  [AgentLevel.System]: 'System',
  [AgentLevel.Orchestrator]: 'Orchestrator',
  [AgentLevel.Manager]: 'Manager',
  [AgentLevel.Specialist]: 'Specialist',
  [AgentLevel.Worker]: 'Worker',
  [AgentLevel.Reviewer]: 'Reviewer',
};

export default function AgentsPage() {
  const { agents, departments } = useMetisStore();
  const enabled = departments.filter((d) => d.enabled);

  return (
    <div>
      <PageHeader
        title="Agents"
        subtitle="The org chart: orchestrator → managers → specialists → reviewer"
      />
      <div className="space-y-6">
        {enabled.map((dept) => {
          const members = agents.filter((a) => a.department === dept.key);
          if (members.length === 0) return null;
          return (
            <section key={dept.key}>
              <h2 className="mb-2 text-sm font-medium text-[var(--ink-secondary)]">{dept.name}</h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {members.map((agent) => (
                  <Card key={agent.id}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{agent.name}</div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {LEVEL_LABEL[agent.level]} · reports to {agentName(agents, agent.managerId)}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                        <span
                          aria-hidden
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              agent.status === 'busy' ? 'var(--status-warning)' : 'var(--status-good)',
                          }}
                        />
                        {agent.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)]">{agent.role}</p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {agent.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-[var(--tint)] px-2 py-0.5 text-xs text-[var(--ink-secondary)]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 text-xs text-[var(--ink-muted)]">
                      {agent.llm.provider}/{agent.llm.model} · temp {agent.llm.temperature}
                      {agent.approvalRequired ? ' · human approval required' : ''}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
