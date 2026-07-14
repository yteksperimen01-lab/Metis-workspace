import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { canTransition, Task, TaskPriority, TaskStatus } from '@metis/shared';
import { newId, nowIso, WorkspaceStore } from '../../persistence/store';

export interface CreateTaskInput {
  title: string;
  description: string;
  priority?: TaskPriority;
  department?: string | null;
  createdBy: string;
  parentTaskId?: string | null;
  workflowId?: string | null;
}

@Injectable()
export class TasksService {
  private readonly store = new WorkspaceStore<Task>((t) => t.id);

  list(workspaceId: string, status?: TaskStatus): Task[] {
    const tasks = this.store.list(workspaceId);
    return status ? tasks.filter((t) => t.status === status) : tasks;
  }

  get(workspaceId: string, id: string): Task {
    const task = this.store.get(workspaceId, id);
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  create(workspaceId: string, input: CreateTaskInput): Task {
    const now = nowIso();
    return this.store.upsert({
      id: newId('task'),
      workspaceId,
      title: input.title,
      description: input.description,
      status: 'created',
      priority: input.priority ?? 'medium',
      department: input.department ?? null,
      assigneeId: null,
      createdBy: input.createdBy,
      parentTaskId: input.parentTaskId ?? null,
      workflowId: input.workflowId ?? null,
      result: null,
      history: [{ status: 'created', at: now, by: input.createdBy }],
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Move a task through the state machine, enforcing legal transitions. */
  transition(
    workspaceId: string,
    id: string,
    to: TaskStatus,
    by: string | null,
    note?: string,
  ): Task {
    const task = this.get(workspaceId, id);
    if (!canTransition(task.status, to)) {
      throw new BadRequestException(
        `Illegal transition ${task.status} → ${to} for task ${id}`,
      );
    }
    const at = nowIso();
    return this.store.upsert({
      ...task,
      status: to,
      updatedAt: at,
      history: [...task.history, { status: to, at, by, note }],
    });
  }

  assign(workspaceId: string, id: string, assigneeId: string, by: string | null): Task {
    const task = this.transition(workspaceId, id, 'assigned', by, `assigned to ${assigneeId}`);
    return this.store.upsert({ ...task, assigneeId, updatedAt: nowIso() });
  }

  setDepartment(workspaceId: string, id: string, department: string): Task {
    const task = this.get(workspaceId, id);
    return this.store.upsert({ ...task, department, updatedAt: nowIso() });
  }

  setResult(workspaceId: string, id: string, result: string): Task {
    const task = this.get(workspaceId, id);
    return this.store.upsert({ ...task, result, updatedAt: nowIso() });
  }
}
