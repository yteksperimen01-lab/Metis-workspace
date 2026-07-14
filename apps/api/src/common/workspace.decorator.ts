import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export const DEFAULT_WORKSPACE = process.env.METIS_DEFAULT_WORKSPACE ?? 'default';

/**
 * Multi-tenancy: every request is scoped to a workspace via the
 * `x-workspace-id` header. Falls back to the default workspace so the
 * alpha can be exercised without auth infrastructure.
 */
export const WorkspaceId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest<Request>();
    const header = req.headers['x-workspace-id'];
    return (Array.isArray(header) ? header[0] : header) ?? DEFAULT_WORKSPACE;
  },
);
