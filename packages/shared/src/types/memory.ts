import { Id, TenantScoped, Timestamped } from './common';

/** Scopes of the layered METIS memory system. */
export type MemoryScope =
  | 'company'
  | 'workspace'
  | 'department'
  | 'project'
  | 'task'
  | 'user'
  | 'knowledge'
  | 'conversation'
  | 'long_term'
  | 'short_term';

export const MEMORY_SCOPES: MemoryScope[] = [
  'company',
  'workspace',
  'department',
  'project',
  'task',
  'user',
  'knowledge',
  'conversation',
  'long_term',
  'short_term',
];

export interface MemoryEntry extends TenantScoped, Timestamped {
  id: Id;
  scope: MemoryScope;
  /** Entity the memory belongs to (department key, task id, user id, ...). */
  subjectId: Id | null;
  key: string;
  content: string;
  /** Embedding vector (pgvector) — populated by the ingestion pipeline. */
  embedding: number[] | null;
  /** Optional TTL for short-term entries. */
  expiresAt: string | null;
}
