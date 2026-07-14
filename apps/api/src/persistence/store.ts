/**
 * Workspace-partitioned in-memory store.
 *
 * Persistence port for the alpha: the API is written against this interface
 * so PostgreSQL/pgvector-backed repositories can be swapped in without
 * touching the domain services.
 */
export class WorkspaceStore<T extends { workspaceId: string }> {
  private readonly byWorkspace = new Map<string, Map<string, T>>();

  constructor(private readonly idOf: (entity: T) => string) {}

  private bucket(workspaceId: string): Map<string, T> {
    let bucket = this.byWorkspace.get(workspaceId);
    if (!bucket) {
      bucket = new Map<string, T>();
      this.byWorkspace.set(workspaceId, bucket);
    }
    return bucket;
  }

  list(workspaceId: string): T[] {
    return [...this.bucket(workspaceId).values()];
  }

  get(workspaceId: string, id: string): T | undefined {
    return this.bucket(workspaceId).get(id);
  }

  upsert(entity: T): T {
    this.bucket(entity.workspaceId).set(this.idOf(entity), entity);
    return entity;
  }

  delete(workspaceId: string, id: string): boolean {
    return this.bucket(workspaceId).delete(id);
  }
}

let counter = 0;

/** Monotonic, human-scannable ids for the alpha (ULIDs later). */
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
