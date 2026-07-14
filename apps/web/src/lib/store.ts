'use client';

import { create } from 'zustand';
import {
  Agent,
  Approval,
  Department,
  SEED_AGENTS,
  SEED_DEPARTMENTS,
  SEED_TOOLS,
  Task,
  ToolDefinition,
  Workflow,
  WORKFLOW_STAGES,
} from '@metis/shared';

const NOW = '2026-07-14T09:00:00.000Z';

function mockTask(
  id: string,
  title: string,
  status: Task['status'],
  department: string,
  assigneeId: string,
  priority: Task['priority'] = 'medium',
  result: string | null = null,
): Task {
  return {
    id,
    workspaceId: 'default',
    title,
    description: title,
    status,
    priority,
    department,
    assigneeId,
    createdBy: 'agent-ceo',
    parentTaskId: null,
    workflowId: null,
    result,
    history: [{ status: 'created', at: NOW, by: 'agent-ceo' }],
    createdAt: NOW,
    updatedAt: NOW,
  };
}

const MOCK_TASKS: Task[] = [
  mockTask('task-1', 'Draft Q3 newsletter copy', 'executing', 'marketing', 'agent-copywriter', 'high'),
  mockTask('task-2', 'Competitor pricing research', 'completed', 'marketing', 'agent-market-researcher'),
  mockTask(
    'task-3',
    'July social media calendar',
    'waiting_approval',
    'marketing',
    'agent-social-media',
    'high',
    'Mon 21/7 — Launch teaser: "Something big lands this week 👀 #MetisLaunch"\nWed 23/7 — Feature spotlight: 60-sec demo clip of the new dashboard\nFri 25/7 — Customer quote graphic + early-bird CTA (link in bio)\nSun 27/7 — Behind-the-scenes thread: how the team built it',
  ),
  mockTask(
    'task-4',
    'Follow up with inbound leads',
    'waiting_approval',
    'sales',
    'agent-sales-specialist',
    'urgent',
    'Subject: Great meeting you at the webinar!\n\nHi {{first_name}},\n\nThanks for joining our session on AI workforces. Based on the questions you asked, I think a 20-minute walkthrough of METIS would be worth your time.\n\nWould Tuesday 10:00 or Thursday 14:00 work for you?\n\nBest,\nSales Team',
  ),
  mockTask('task-5', 'Weekly pipeline report', 'reviewing', 'sales', 'agent-sales-manager'),
  mockTask('task-6', 'Landing page A/B test copy', 'assigned', 'marketing', 'agent-copywriter'),
  mockTask('task-7', 'Prospect list enrichment', 'completed', 'sales', 'agent-sales-specialist'),
  mockTask('task-8', 'Brand voice guidelines', 'planning', 'marketing', 'agent-marketing-manager', 'low'),
  mockTask('task-9', 'Renewal outreach sequence', 'failed', 'sales', 'agent-sales-specialist'),
  mockTask('task-10', 'Board update summary', 'completed', 'executive', 'agent-ceo'),
];

const MOCK_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-1',
    workspaceId: 'default',
    name: 'Weekly content pipeline',
    description: 'Research → draft → review → approve → publish, every Monday',
    status: 'active',
    department: 'marketing',
    steps: WORKFLOW_STAGES.map((stage) => ({ stage, agentId: null, humanGate: stage === 'approval' })),
    schedule: '0 9 * * 1',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'wf-2',
    workspaceId: 'default',
    name: 'Lead follow-up loop',
    description: 'Qualify inbound leads and schedule first calls',
    status: 'active',
    department: 'sales',
    steps: WORKFLOW_STAGES.map((stage) => ({ stage, agentId: null, humanGate: stage === 'approval' })),
    schedule: '0 * * * *',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'wf-3',
    workspaceId: 'default',
    name: 'Monthly investor report',
    description: 'Collect KPIs, draft narrative, CEO review',
    status: 'draft',
    department: 'executive',
    steps: WORKFLOW_STAGES.map((stage) => ({ stage, agentId: null, humanGate: stage === 'approval' })),
    schedule: null,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

const MOCK_APPROVALS: Approval[] = [
  {
    id: 'approval-1',
    workspaceId: 'default',
    taskId: 'task-3',
    requestedBy: 'agent-social-media',
    reason: 'Social posts publish externally — human sign-off required',
    status: 'pending',
    decidedBy: null,
    decidedAt: null,
    createdAt: NOW,
  },
  {
    id: 'approval-2',
    workspaceId: 'default',
    taskId: 'task-4',
    requestedBy: 'agent-sales-specialist',
    reason: 'Outbound email to 12 leads — human sign-off required',
    status: 'pending',
    decidedBy: null,
    decidedAt: null,
    createdAt: NOW,
  },
];

export interface LogEntry {
  id: string;
  at: string;
  agentId: string;
  message: string;
  level: 'info' | 'warn' | 'error';
}

const MOCK_LOGS: LogEntry[] = [
  { id: 'log-1', at: '09:02:11', agentId: 'agent-ceo', message: 'Delegated "Draft Q3 newsletter copy" to Marketing', level: 'info' },
  { id: 'log-2', at: '09:02:14', agentId: 'agent-marketing-manager', message: 'Assigned task-1 to Copywriter', level: 'info' },
  { id: 'log-3', at: '09:05:40', agentId: 'agent-copywriter', message: 'Started drafting newsletter (iteration 1/8)', level: 'info' },
  { id: 'log-4', at: '09:11:03', agentId: 'agent-social-media', message: 'Calendar ready — requested human approval', level: 'warn' },
  { id: 'log-5', at: '09:12:57', agentId: 'agent-sales-specialist', message: 'Outreach batch parked at approval gate', level: 'warn' },
  { id: 'log-6', at: '09:14:22', agentId: 'agent-reviewer', message: 'task-9 failed style review after 3 attempts', level: 'error' },
  { id: 'log-7', at: '09:15:08', agentId: 'agent-market-researcher', message: 'Competitor research stored to department memory', level: 'info' },
];

export interface CreateWorkflowInput {
  name: string;
  description: string;
  department: string;
  schedule: string | null;
  humanGate: boolean;
}

interface MetisState {
  agents: Agent[];
  departments: Department[];
  tools: ToolDefinition[];
  tasks: Task[];
  workflows: Workflow[];
  approvals: Approval[];
  logs: LogEntry[];
  decideApproval: (id: string, approved: boolean) => void;
  addWorkflow: (input: CreateWorkflowInput) => void;
}

export const useMetisStore = create<MetisState>((set) => ({
  agents: SEED_AGENTS,
  departments: SEED_DEPARTMENTS,
  tools: SEED_TOOLS,
  tasks: MOCK_TASKS,
  workflows: MOCK_WORKFLOWS,
  approvals: MOCK_APPROVALS,
  logs: MOCK_LOGS,
  addWorkflow: (input) =>
    set((state) => {
      const now = new Date().toISOString();
      const workflow: Workflow = {
        id: `wf-${Date.now().toString(36)}`,
        workspaceId: 'default',
        name: input.name,
        description: input.description || 'No description yet',
        status: 'draft',
        department: input.department,
        steps: WORKFLOW_STAGES.map((stage) => ({
          stage,
          agentId: null,
          humanGate: stage === 'approval' && input.humanGate,
        })),
        schedule: input.schedule,
        createdAt: now,
        updatedAt: now,
      };
      return { workflows: [workflow, ...state.workflows] };
    }),
  decideApproval: (id, approved) =>
    set((state) => {
      const approval = state.approvals.find((a) => a.id === id);
      if (!approval || approval.status !== 'pending') return state;
      return {
        approvals: state.approvals.map((a) =>
          a.id === id
            ? {
                ...a,
                status: approved ? 'approved' : 'rejected',
                decidedBy: 'user',
                decidedAt: new Date().toISOString(),
              }
            : a,
        ),
        tasks: state.tasks.map((t) =>
          t.id === approval.taskId
            ? { ...t, status: approved ? 'completed' : 'executing' }
            : t,
        ),
      };
    }),
}));

export function agentName(agents: Agent[], id: string | null): string {
  if (!id) return '—';
  return agents.find((a) => a.id === id)?.name ?? id;
}
