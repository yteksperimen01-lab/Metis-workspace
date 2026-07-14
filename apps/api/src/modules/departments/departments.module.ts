import { Controller, Get, Injectable, Module, NotFoundException, Param } from '@nestjs/common';
import { Department, SEED_DEPARTMENTS } from '@metis/shared';
import { WorkspaceId } from '../../common/workspace.decorator';
import { WorkspaceStore } from '../../persistence/store';

@Injectable()
export class DepartmentsService {
  private readonly store = new WorkspaceStore<Department>((d) => d.key);

  constructor() {
    for (const dept of SEED_DEPARTMENTS) this.store.upsert({ ...dept });
  }

  list(workspaceId: string): Department[] {
    return this.store.list(workspaceId);
  }

  get(workspaceId: string, key: string): Department {
    const dept = this.store.get(workspaceId, key);
    if (!dept) throw new NotFoundException(`Department ${key} not found`);
    return dept;
  }
}

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departments: DepartmentsService) {}

  @Get()
  list(@WorkspaceId() workspaceId: string): Department[] {
    return this.departments.list(workspaceId);
  }

  @Get(':key')
  get(@WorkspaceId() workspaceId: string, @Param('key') key: string): Department {
    return this.departments.get(workspaceId, key);
  }
}

@Module({
  controllers: [DepartmentsController],
  providers: [DepartmentsService],
  exports: [DepartmentsService],
})
export class DepartmentsModule {}
