import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { MemoryEntry, MemoryScope } from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { newId, nowIso, WorkspaceStore } from '../../persistence/store';

export interface WriteMemoryInput {
  scope: MemoryScope;
  subjectId?: string | null;
  key: string;
  content: string;
  expiresAt?: string | null;
}

/**
 * Layered memory system. The alpha stores plain text per scope; the
 * pgvector-backed semantic index plugs in behind the same interface.
 */
@Injectable()
export class MemoryService {
  private readonly store = new WorkspaceStore<MemoryEntry>((m) => m.id);

  list(workspaceId: string, scope?: MemoryScope, subjectId?: string): MemoryEntry[] {
    const live = this.store
      .list(workspaceId)
      .filter((m) => !m.expiresAt || m.expiresAt > nowIso());
    return live.filter(
      (m) =>
        (scope === undefined || m.scope === scope) &&
        (subjectId === undefined || m.subjectId === subjectId),
    );
  }

  write(workspaceId: string, input: WriteMemoryInput): MemoryEntry {
    const now = nowIso();
    return this.store.upsert({
      id: newId('mem'),
      workspaceId,
      scope: input.scope,
      subjectId: input.subjectId ?? null,
      key: input.key,
      content: input.content,
      embedding: null,
      expiresAt: input.expiresAt ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  remove(workspaceId: string, id: string): void {
    if (!this.store.delete(workspaceId, id)) {
      throw new NotFoundException(`Memory entry ${id} not found`);
    }
  }
}

@Controller('memory')
export class MemoryController {
  constructor(private readonly memory: MemoryService) {}

  @Get()
  list(
    @WorkspaceId() workspaceId: string,
    @Query('scope') scope?: MemoryScope,
    @Query('subjectId') subjectId?: string,
  ): MemoryEntry[] {
    return this.memory.list(workspaceId, scope, subjectId);
  }

  @Post()
  write(@WorkspaceId() workspaceId: string, @Body() input: WriteMemoryInput): MemoryEntry {
    return this.memory.write(workspaceId, input);
  }

  @Delete(':id')
  remove(@WorkspaceId() workspaceId: string, @Param('id') id: string): { deleted: true } {
    this.memory.remove(workspaceId, id);
    return { deleted: true };
  }
}

@Module({
  controllers: [MemoryController],
  providers: [MemoryService],
  exports: [MemoryService],
})
export class MemoryModule {}
