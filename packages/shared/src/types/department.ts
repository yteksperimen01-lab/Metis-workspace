import { DepartmentKey } from './agent';
import { Id, TenantScoped } from './common';

export interface Department extends TenantScoped {
  key: DepartmentKey;
  name: string;
  /** Agent id of the department manager. */
  managerId: Id;
  enabled: boolean;
}

export interface Approval extends TenantScoped {
  id: Id;
  taskId: Id;
  requestedBy: Id;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  decidedBy: Id | null;
  decidedAt: string | null;
  createdAt: string;
}
