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
import { Approval } from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { newId, nowIso, WorkspaceStore } from '../../persistence/store';
import { TasksModule } from '../tasks/tasks.module';
import { TasksService } from '../tasks/tasks.service';

/**
 * Human-in-the-loop gate. Agent output that carries side effects parks the
 * task in `waiting_approval` until a human approves or rejects it here.
 */
@Injectable()
export class ApprovalsService {
  private readonly store = new WorkspaceStore<Approval>((a) => a.id);

  constructor(private readonly tasks: TasksService) {}

  list(workspaceId: string): Approval[] {
    return this.store.list(workspaceId);
  }

  pending(workspaceId: string): Approval[] {
    return this.list(workspaceId).filter((a) => a.status === 'pending');
  }

  request(workspaceId: string, taskId: string, requestedBy: string, reason: string): Approval {
    this.tasks.transition(workspaceId, taskId, 'waiting_approval', requestedBy, reason);
    return this.store.upsert({
      id: newId('approval'),
      workspaceId,
      taskId,
      requestedBy,
      reason,
      status: 'pending',
      decidedBy: null,
      decidedAt: null,
      createdAt: nowIso(),
    });
  }

  decide(workspaceId: string, id: string, approved: boolean, decidedBy: string): Approval {
    const approval = this.store.get(workspaceId, id);
    if (!approval) throw new NotFoundException(`Approval ${id} not found`);
    if (approval.status !== 'pending') return approval;

    if (approved) {
      this.tasks.transition(workspaceId, approval.taskId, 'completed', decidedBy, 'approved');
    } else {
      this.tasks.transition(
        workspaceId,
        approval.taskId,
        'executing',
        decidedBy,
        'rejected — rework requested',
      );
    }
    return this.store.upsert({
      ...approval,
      status: approved ? 'approved' : 'rejected',
      decidedBy,
      decidedAt: nowIso(),
    });
  }
}

@Controller('approvals')
export class ApprovalsController {
  constructor(private readonly approvals: ApprovalsService) {}

  @Get()
  list(@WorkspaceId() workspaceId: string): Approval[] {
    return this.approvals.list(workspaceId);
  }

  @Get('pending')
  pending(@WorkspaceId() workspaceId: string): Approval[] {
    return this.approvals.pending(workspaceId);
  }

  @Post(':id/decide')
  decide(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() body: { approved: boolean; decidedBy: string },
  ): Approval {
    return this.approvals.decide(workspaceId, id, body.approved, body.decidedBy);
  }
}

@Module({
  imports: [TasksModule],
  controllers: [ApprovalsController],
  providers: [ApprovalsService],
  exports: [ApprovalsService],
})
export class ApprovalsModule {}
