import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Agent, DepartmentKey } from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { AgentsService, CreateAgentInput } from './agents.service';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agents: AgentsService) {}

  @Get()
  list(
    @WorkspaceId() workspaceId: string,
    @Query('department') department?: DepartmentKey,
  ): Agent[] {
    return this.agents.list(workspaceId, department);
  }

  @Get(':id')
  get(@WorkspaceId() workspaceId: string, @Param('id') id: string): Agent {
    return this.agents.get(workspaceId, id);
  }

  @Get(':id/reports')
  reports(@WorkspaceId() workspaceId: string, @Param('id') id: string): Agent[] {
    return this.agents.reportsOf(workspaceId, id);
  }

  @Post()
  create(@WorkspaceId() workspaceId: string, @Body() input: CreateAgentInput): Agent {
    return this.agents.create(workspaceId, input);
  }

  @Patch(':id')
  update(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() patch: Partial<CreateAgentInput>,
  ): Agent {
    return this.agents.update(workspaceId, id, patch);
  }

  @Delete(':id')
  remove(@WorkspaceId() workspaceId: string, @Param('id') id: string): { deleted: true } {
    this.agents.remove(workspaceId, id);
    return { deleted: true };
  }
}
