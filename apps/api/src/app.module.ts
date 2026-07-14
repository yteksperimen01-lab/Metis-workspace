import { Module } from '@nestjs/common';
import { AgentsModule } from './modules/agents/agents.module';
import { ApprovalsModule } from './modules/approvals/approvals.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { LlmModule } from './modules/llm/llm.module';
import { MemoryModule } from './modules/memory/memory.module';
import { OrchestratorModule } from './modules/orchestrator/orchestrator.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { ToolsModule } from './modules/tools/tools.module';
import { WorkflowsModule } from './modules/workflows/workflows.module';

@Module({
  imports: [
    AgentsModule,
    DepartmentsModule,
    ToolsModule,
    TasksModule,
    WorkflowsModule,
    MemoryModule,
    ApprovalsModule,
    LlmModule,
    OrchestratorModule,
  ],
})
export class AppModule {}
