import { Id, TenantScoped, Timestamped } from './common';

export type TaskStatus =
  | 'created'
  | 'planning'
  | 'assigned'
  | 'executing'
  | 'reviewing'
  | 'waiting_approval'
  | 'completed'
  | 'failed'
  | 'cancelled';

export const TASK_STATUSES: TaskStatus[] = [
  'created',
  'planning',
  'assigned',
  'executing',
  'reviewing',
  'waiting_approval',
  'completed',
  'failed',
  'cancelled',
];

/**
 * Legal transitions of the task state machine. Any status may move to
 * `failed` or `cancelled`; forward progress follows the pipeline.
 */
export const TASK_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  created: ['planning', 'assigned', 'failed', 'cancelled'],
  planning: ['assigned', 'failed', 'cancelled'],
  assigned: ['executing', 'failed', 'cancelled'],
  executing: ['reviewing', 'waiting_approval', 'completed', 'failed', 'cancelled'],
  reviewing: ['waiting_approval', 'completed', 'executing', 'failed', 'cancelled'],
  waiting_approval: ['completed', 'executing', 'failed', 'cancelled'],
  completed: [],
  failed: [],
  cancelled: [],
};

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  return TASK_TRANSITIONS[from].includes(to);
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task extends TenantScoped, Timestamped {
  id: Id;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  department: string | null;
  /** Agent currently responsible for the task. */
  assigneeId: Id | null;
  /** Agent (or user) that created / delegated the task. */
  createdBy: Id;
  parentTaskId: Id | null;
  workflowId: Id | null;
  /** Free-form execution output. */
  result: string | null;
  /** Status history for auditability. */
  history: Array<{ status: TaskStatus; at: string; by: Id | null; note?: string }>;
}
