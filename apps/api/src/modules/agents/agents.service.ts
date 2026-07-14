import { Injectable, NotFoundException } from '@nestjs/common';
import { Agent, DepartmentKey, SEED_AGENTS } from '@metis/shared';
import { newId, nowIso, WorkspaceStore } from '../../persistence/store';

export type CreateAgentInput = Omit<
  Agent,
  'id' | 'workspaceId' | 'createdAt' | 'updatedAt' | 'status'
>;

@Injectable()
export class AgentsService {
  private readonly store = new WorkspaceStore<Agent>((a) => a.id);

  constructor() {
    for (const agent of SEED_AGENTS) {
      this.store.upsert({ ...agent });
    }
  }

  list(workspaceId: string, department?: DepartmentKey): Agent[] {
    const agents = this.store.list(workspaceId);
    return department ? agents.filter((a) => a.department === department) : agents;
  }

  get(workspaceId: string, id: string): Agent {
    const agent = this.store.get(workspaceId, id);
    if (!agent) throw new NotFoundException(`Agent ${id} not found`);
    return agent;
  }

  create(workspaceId: string, input: CreateAgentInput): Agent {
    const now = nowIso();
    return this.store.upsert({
      ...input,
      id: newId('agent'),
      workspaceId,
      status: 'idle',
      createdAt: now,
      updatedAt: now,
    });
  }

  update(workspaceId: string, id: string, patch: Partial<CreateAgentInput>): Agent {
    const agent = this.get(workspaceId, id);
    return this.store.upsert({ ...agent, ...patch, id, workspaceId, updatedAt: nowIso() });
  }

  setStatus(workspaceId: string, id: string, status: Agent['status']): Agent {
    const agent = this.get(workspaceId, id);
    return this.store.upsert({ ...agent, status, updatedAt: nowIso() });
  }

  remove(workspaceId: string, id: string): void {
    if (!this.store.delete(workspaceId, id)) {
      throw new NotFoundException(`Agent ${id} not found`);
    }
  }

  /** Direct reports of an agent within the hierarchy. */
  reportsOf(workspaceId: string, managerId: string): Agent[] {
    return this.store.list(workspaceId).filter((a) => a.managerId === managerId);
  }
}
