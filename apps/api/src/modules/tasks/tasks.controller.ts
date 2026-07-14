import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { Task, TaskStatus } from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { CreateTaskInput, TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  list(@WorkspaceId() workspaceId: string, @Query('status') status?: TaskStatus): Task[] {
    return this.tasks.list(workspaceId, status);
  }

  @Get(':id')
  get(@WorkspaceId() workspaceId: string, @Param('id') id: string): Task {
    return this.tasks.get(workspaceId, id);
  }

  @Post()
  create(@WorkspaceId() workspaceId: string, @Body() input: CreateTaskInput): Task {
    return this.tasks.create(workspaceId, input);
  }

  @Post(':id/transition')
  transition(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() body: { to: TaskStatus; by?: string; note?: string },
  ): Task {
    return this.tasks.transition(workspaceId, id, body.to, body.by ?? null, body.note);
  }

  @Post(':id/assign')
  assign(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() body: { assigneeId: string; by?: string },
  ): Task {
    return this.tasks.assign(workspaceId, id, body.assigneeId, body.by ?? null);
  }
}
