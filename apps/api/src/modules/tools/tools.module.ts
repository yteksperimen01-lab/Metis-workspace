import {
  Controller,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  NotFoundException,
} from '@nestjs/common';
import { Agent, SEED_TOOLS, ToolDefinition, ToolName } from '@metis/shared';

@Injectable()
export class ToolsService {
  private readonly registry = new Map<ToolName, ToolDefinition>(
    SEED_TOOLS.map((t) => [t.name, t]),
  );

  list(): ToolDefinition[] {
    return [...this.registry.values()];
  }

  get(name: ToolName): ToolDefinition {
    const tool = this.registry.get(name);
    if (!tool) throw new NotFoundException(`Tool ${name} is not registered`);
    return tool;
  }

  /**
   * Secure by default: an agent may only invoke a tool it has been granted,
   * and only when it holds the tool's required permission.
   */
  assertAgentMayUse(agent: Agent, name: ToolName): ToolDefinition {
    const tool = this.get(name);
    if (!agent.tools.includes(name)) {
      throw new ForbiddenException(`Agent ${agent.id} has no access to tool ${name}`);
    }
    if (!agent.permissions.includes(tool.requiredPermission)) {
      throw new ForbiddenException(
        `Agent ${agent.id} lacks '${tool.requiredPermission}' permission required by ${name}`,
      );
    }
    return tool;
  }
}

@Controller('tools')
export class ToolsController {
  constructor(private readonly tools: ToolsService) {}

  @Get()
  list(): ToolDefinition[] {
    return this.tools.list();
  }
}

@Module({
  controllers: [ToolsController],
  providers: [ToolsService],
  exports: [ToolsService],
})
export class ToolsModule {}
