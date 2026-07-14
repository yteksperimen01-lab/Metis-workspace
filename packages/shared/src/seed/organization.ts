import { Agent, AgentLevel, DepartmentKey } from '../types/agent';
import { Department } from '../types/department';
import { ToolDefinition } from '../types/tool';

const WORKSPACE = 'default';
const NOW = '2026-07-14T00:00:00.000Z';

/**
 * MVP seed organization: Executive, Marketing and Sales departments with a
 * hierarchical chain of command (CEO → managers → specialists → reviewer).
 * The full org chart (finance, hr, development, operations, customer_support)
 * activates in later milestones.
 */
export const SEED_DEPARTMENTS: Department[] = [
  { workspaceId: WORKSPACE, key: 'executive', name: 'Executive', managerId: 'agent-ceo', enabled: true },
  { workspaceId: WORKSPACE, key: 'marketing', name: 'Marketing', managerId: 'agent-marketing-manager', enabled: true },
  { workspaceId: WORKSPACE, key: 'sales', name: 'Sales', managerId: 'agent-sales-manager', enabled: true },
  { workspaceId: WORKSPACE, key: 'finance', name: 'Finance', managerId: 'agent-finance-manager', enabled: false },
  { workspaceId: WORKSPACE, key: 'hr', name: 'HR', managerId: 'agent-hr-manager', enabled: false },
  { workspaceId: WORKSPACE, key: 'development', name: 'Development', managerId: 'agent-engineering-manager', enabled: false },
  { workspaceId: WORKSPACE, key: 'operations', name: 'Operations', managerId: 'agent-operations-manager', enabled: false },
  { workspaceId: WORKSPACE, key: 'customer_support', name: 'Customer Support', managerId: 'agent-support-manager', enabled: false },
];

function agent(partial: {
  id: string;
  name: string;
  role: string;
  level: AgentLevel;
  department: DepartmentKey;
  managerId: string | null;
  skills: string[];
  tools: Agent['tools'];
  permissions: Agent['permissions'];
  approvalRequired?: boolean;
  temperature?: number;
}): Agent {
  return {
    workspaceId: WORKSPACE,
    createdAt: NOW,
    updatedAt: NOW,
    memory: ['workspace', 'department', 'task', 'short_term'],
    llm: {
      provider: 'anthropic',
      model: 'claude-sonnet-5',
      temperature: partial.temperature ?? 0.3,
    },
    maxIterations: 8,
    timeoutMs: 120_000,
    retry: { maxAttempts: 3, backoffMs: 2_000 },
    approvalRequired: partial.approvalRequired ?? false,
    status: 'idle',
    ...partial,
  };
}

export const SEED_AGENTS: Agent[] = [
  agent({
    id: 'agent-ceo',
    name: 'CEO Agent',
    role: 'Chief Executive — receives goals, delegates to department managers',
    level: AgentLevel.Orchestrator,
    department: 'executive',
    managerId: null,
    skills: ['goal decomposition', 'delegation', 'prioritization', 'reporting'],
    tools: ['gmail', 'google_calendar', 'google_drive'],
    permissions: ['read', 'write', 'approve', 'execute', 'manage', 'admin'],
    temperature: 0.2,
  }),
  agent({
    id: 'agent-marketing-manager',
    name: 'Marketing Manager',
    role: 'Plans campaigns and coordinates marketing specialists',
    level: AgentLevel.Manager,
    department: 'marketing',
    managerId: 'agent-ceo',
    skills: ['campaign planning', 'content strategy', 'brand management'],
    tools: ['gmail', 'google_drive', 'google_calendar', 'browser'],
    permissions: ['read', 'write', 'execute', 'manage'],
  }),
  agent({
    id: 'agent-sales-manager',
    name: 'Sales Manager',
    role: 'Owns the pipeline and coordinates sales specialists',
    level: AgentLevel.Manager,
    department: 'sales',
    managerId: 'agent-ceo',
    skills: ['pipeline management', 'forecasting', 'lead qualification'],
    tools: ['gmail', 'google_calendar', 'google_drive'],
    permissions: ['read', 'write', 'execute', 'manage'],
  }),
  agent({
    id: 'agent-copywriter',
    name: 'Copywriter',
    role: 'Writes marketing copy, emails and landing pages',
    level: AgentLevel.Specialist,
    department: 'marketing',
    managerId: 'agent-marketing-manager',
    skills: ['copywriting', 'email sequences', 'landing pages', 'seo writing'],
    tools: ['google_drive', 'browser'],
    permissions: ['read', 'write', 'execute'],
    temperature: 0.7,
  }),
  agent({
    id: 'agent-market-researcher',
    name: 'Market Researcher',
    role: 'Researches markets, competitors and audiences',
    level: AgentLevel.Specialist,
    department: 'marketing',
    managerId: 'agent-marketing-manager',
    skills: ['market research', 'competitor analysis', 'trend analysis'],
    tools: ['browser', 'google_drive'],
    permissions: ['read', 'write', 'execute'],
  }),
  agent({
    id: 'agent-social-media',
    name: 'Social Media Specialist',
    role: 'Creates and schedules social media content',
    level: AgentLevel.Specialist,
    department: 'marketing',
    managerId: 'agent-marketing-manager',
    skills: ['social media', 'content calendars', 'community management'],
    tools: ['browser', 'google_drive', 'google_calendar'],
    permissions: ['read', 'write', 'execute'],
    approvalRequired: true,
    temperature: 0.6,
  }),
  agent({
    id: 'agent-sales-specialist',
    name: 'Sales Specialist',
    role: 'Handles outreach, follow-ups and meeting scheduling',
    level: AgentLevel.Specialist,
    department: 'sales',
    managerId: 'agent-sales-manager',
    skills: ['outreach', 'follow-up', 'crm hygiene', 'scheduling'],
    tools: ['gmail', 'google_calendar'],
    permissions: ['read', 'write', 'execute'],
    approvalRequired: true,
  }),
  agent({
    id: 'agent-reviewer',
    name: 'Reviewer',
    role: 'Quality-checks agent output before approval or delivery',
    level: AgentLevel.Reviewer,
    department: 'executive',
    managerId: 'agent-ceo',
    skills: ['quality assurance', 'fact checking', 'style review'],
    tools: ['google_drive'],
    permissions: ['read', 'approve'],
    temperature: 0.1,
  }),
];

/** MVP tool registry. */
export const SEED_TOOLS: ToolDefinition[] = [
  {
    name: 'gmail',
    label: 'Gmail',
    description: 'Read, draft and send email',
    requiredPermission: 'execute',
    sideEffects: true,
  },
  {
    name: 'google_drive',
    label: 'Google Drive',
    description: 'Read and write documents and files',
    requiredPermission: 'write',
    sideEffects: true,
  },
  {
    name: 'google_calendar',
    label: 'Google Calendar',
    description: 'Read availability, create and update events',
    requiredPermission: 'execute',
    sideEffects: true,
  },
  {
    name: 'browser',
    label: 'Browser',
    description: 'Browse the web for research (read-only)',
    requiredPermission: 'read',
    sideEffects: false,
  },
];
