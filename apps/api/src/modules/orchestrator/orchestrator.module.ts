import { Body, Controller, Module, Post } from '@nestjs/common';
import { WorkspaceId } from '../../common/workspace.decorator';
import { AgentsModule } from '../agents/agents.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { DepartmentsModule } from '../departments/departments.module';
import { LlmModule } from '../llm/llm.module';
import { TasksModule } from '../tasks/tasks.module';
import { DelegationResult, OrchestratorService } from './orchestrator.service';

@Controller('orchestrator')
export class OrchestratorController {
  constructor(private readonly orchestrator: OrchestratorService) {}

  /** Entry point of the platform: hand METIS a goal, get a delegation chain. */
  @Post('delegate')
  delegate(
    @WorkspaceId() workspaceId: string,
    @Body() body: { goal: string; createdBy?: string },
  ): Promise<DelegationResult> {
    return this.orchestrator.delegate(workspaceId, body.goal, body.createdBy ?? 'user');
  }
}

@Module({
  imports: [AgentsModule, TasksModule, ApprovalsModule, DepartmentsModule, LlmModule],
  controllers: [OrchestratorController],
  providers: [OrchestratorService],
})
export class OrchestratorModule {}
