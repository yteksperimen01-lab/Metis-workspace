import { Id, Permission, TenantScoped, Timestamped } from './common';
import { LLMProvider } from './llm';
import { ToolName } from './tool';

/**
 * Hierarchy levels of the METIS organization.
 * Lower number = higher authority.
 */
export enum AgentLevel {
  System = 0,
  Orchestrator = 1,
  Manager = 2,
  Specialist = 3,
  Worker = 4,
  Reviewer = 5,
}

export type DepartmentKey =
  | 'executive'
  | 'marketing'
  | 'sales'
  | 'finance'
  | 'hr'
  | 'development'
  | 'operations'
  | 'customer_support';

export interface AgentLLMConfig {
  provider: LLMProvider;
  model: string;
  temperature: number;
}

export interface AgentRetryPolicy {
  maxAttempts: number;
  backoffMs: number;
}

export interface Agent extends TenantScoped, Timestamped {
  id: Id;
  name: string;
  role: string;
  level: AgentLevel;
  department: DepartmentKey;
  /** Agent id of this agent's manager; null for the top of the hierarchy. */
  managerId: Id | null;
  skills: string[];
  tools: ToolName[];
  permissions: Permission[];
  /** Memory scopes this agent may read/write. */
  memory: string[];
  llm: AgentLLMConfig;
  maxIterations: number;
  /** Per-run timeout in milliseconds. */
  timeoutMs: number;
  retry: AgentRetryPolicy;
  /** When true, agent output requires human approval before taking effect. */
  approvalRequired: boolean;
  status: 'idle' | 'busy' | 'offline';
}
