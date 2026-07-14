/** Identifier shared by all METIS entities. */
export type Id = string;

/** Every entity in METIS is scoped to a tenant workspace. */
export interface TenantScoped {
  workspaceId: Id;
}

export interface Timestamped {
  createdAt: string;
  updatedAt: string;
}

export type Permission =
  | 'read'
  | 'write'
  | 'approve'
  | 'execute'
  | 'delete'
  | 'manage'
  | 'admin';

export const ALL_PERMISSIONS: Permission[] = [
  'read',
  'write',
  'approve',
  'execute',
  'delete',
  'manage',
  'admin',
];
