import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import {
  Workflow,
  WorkflowRun,
  WorkflowStatus,
  WorkflowStep,
  WORKFLOW_STAGES,
} from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { newId, nowIso, WorkspaceStore } from '../../persistence/store';

export interface CreateWorkflowInput {
  name: string;
  description: string;
  department?: string | null;
  steps?: WorkflowStep[];
  schedule?: string | null;
}

/** Default pipeline: every stage, human gate on the approval stage. */
function defaultSteps(): WorkflowStep[] {
  return WORKFLOW_STAGES.map((stage) => ({
    stage,
    agentId: null,
    humanGate: stage === 'approval',
  }));
}

/**
 * Workflow definitions and runs. Execution is orchestrated in-process for
 * the alpha; the Temporal engine takes over durable execution behind the
 * same run model.
 */
@Injectable()
export class WorkflowsService {
  private readonly workflows = new WorkspaceStore<Workflow>((w) => w.id);
  private readonly runs = new WorkspaceStore<WorkflowRun>((r) => r.id);

  list(workspaceId: string): Workflow[] {
    return this.workflows.list(workspaceId);
  }

  get(workspaceId: string, id: string): Workflow {
    const wf = this.workflows.get(workspaceId, id);
    if (!wf) throw new NotFoundException(`Workflow ${id} not found`);
    return wf;
  }

  create(workspaceId: string, input: CreateWorkflowInput): Workflow {
    const now = nowIso();
    return this.workflows.upsert({
      id: newId('wf'),
      workspaceId,
      name: input.name,
      description: input.description,
      status: 'draft',
      department: input.department ?? null,
      steps: input.steps ?? defaultSteps(),
      schedule: input.schedule ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  setStatus(workspaceId: string, id: string, status: WorkflowStatus): Workflow {
    const wf = this.get(workspaceId, id);
    return this.workflows.upsert({ ...wf, status, updatedAt: nowIso() });
  }

  listRuns(workspaceId: string, workflowId?: string): WorkflowRun[] {
    const runs = this.runs.list(workspaceId);
    return workflowId ? runs.filter((r) => r.workflowId === workflowId) : runs;
  }

  /**
   * Start a run. The run advances stage-by-stage and parks at the first
   * human-gated step, mirroring the approval-first execution model.
   */
  start(workspaceId: string, workflowId: string): WorkflowRun {
    const wf = this.get(workspaceId, workflowId);
    const gate = wf.steps.find((s) => s.humanGate);
    const run: WorkflowRun = {
      id: newId('run'),
      workspaceId,
      workflowId,
      startedAt: nowIso(),
      finishedAt: null,
      currentStage: gate ? gate.stage : wf.steps[wf.steps.length - 1]?.stage ?? 'reporter',
      status: gate ? 'waiting_approval' : 'succeeded',
      taskIds: [],
    };
    if (!gate) run.finishedAt = nowIso();
    return this.runs.upsert(run);
  }

  /** Resume a run past its human gate. */
  approve(workspaceId: string, runId: string): WorkflowRun {
    const run = this.runs.get(workspaceId, runId);
    if (!run) throw new NotFoundException(`Workflow run ${runId} not found`);
    if (run.status !== 'waiting_approval') return run;
    return this.runs.upsert({
      ...run,
      currentStage: 'reporter',
      status: 'succeeded',
      finishedAt: nowIso(),
    });
  }
}

@Controller('workflows')
export class WorkflowsController {
  constructor(private readonly workflows: WorkflowsService) {}

  @Get()
  list(@WorkspaceId() workspaceId: string): Workflow[] {
    return this.workflows.list(workspaceId);
  }

  @Get('runs')
  runs(@WorkspaceId() workspaceId: string): WorkflowRun[] {
    return this.workflows.listRuns(workspaceId);
  }

  @Get(':id')
  get(@WorkspaceId() workspaceId: string, @Param('id') id: string): Workflow {
    return this.workflows.get(workspaceId, id);
  }

  @Post()
  create(@WorkspaceId() workspaceId: string, @Body() input: CreateWorkflowInput): Workflow {
    return this.workflows.create(workspaceId, input);
  }

  @Post(':id/status')
  setStatus(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() body: { status: WorkflowStatus },
  ): Workflow {
    return this.workflows.setStatus(workspaceId, id, body.status);
  }

  @Post(':id/start')
  start(@WorkspaceId() workspaceId: string, @Param('id') id: string): WorkflowRun {
    return this.workflows.start(workspaceId, id);
  }

  @Post('runs/:runId/approve')
  approve(@WorkspaceId() workspaceId: string, @Param('runId') runId: string): WorkflowRun {
    return this.workflows.approve(workspaceId, runId);
  }
}

@Module({
  controllers: [WorkflowsController],
  providers: [WorkflowsService],
  exports: [WorkflowsService],
})
export class WorkflowsModule {}
