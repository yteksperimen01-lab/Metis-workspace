import { Id, TenantScoped, Timestamped } from './common';

export type WorkflowStatus = 'draft' | 'active' | 'paused' | 'archived';

export const WORKFLOW_STATUSES: WorkflowStatus[] = [
  'draft',
  'active',
  'paused',
  'archived',
];

/** Pipeline stages every METIS workflow run passes through. */
export type WorkflowStage =
  | 'planner'
  | 'decomposer'
  | 'scheduler'
  | 'executor'
  | 'reviewer'
  | 'approval'
  | 'reporter';

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'planner',
  'decomposer',
  'scheduler',
  'executor',
  'reviewer',
  'approval',
  'reporter',
];

export interface WorkflowStep {
  stage: WorkflowStage;
  /** Agent id responsible for the stage, if pinned. */
  agentId: Id | null;
  /** Whether a human must approve before the run continues past this step. */
  humanGate: boolean;
}

export interface Workflow extends TenantScoped, Timestamped {
  id: Id;
  name: string;
  description: string;
  status: WorkflowStatus;
  department: string | null;
  steps: WorkflowStep[];
  /** Cron expression when the workflow runs on a schedule. */
  schedule: string | null;
}

export interface WorkflowRun extends TenantScoped {
  id: Id;
  workflowId: Id;
  startedAt: string;
  finishedAt: string | null;
  currentStage: WorkflowStage;
  status: 'running' | 'waiting_approval' | 'succeeded' | 'failed';
  taskIds: Id[];
}
