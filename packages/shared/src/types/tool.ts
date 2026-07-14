import { Permission } from './common';

export type ToolName =
  | 'gmail'
  | 'google_calendar'
  | 'google_drive'
  | 'docs'
  | 'sheets'
  | 'slack'
  | 'notion'
  | 'github'
  | 'whatsapp'
  | 'canva'
  | 'browser'
  | 'filesystem';

export const TOOL_NAMES: ToolName[] = [
  'gmail',
  'google_calendar',
  'google_drive',
  'docs',
  'sheets',
  'slack',
  'notion',
  'github',
  'whatsapp',
  'canva',
  'browser',
  'filesystem',
];

export interface ToolDefinition {
  name: ToolName;
  label: string;
  description: string;
  /** Permission an agent must hold to invoke this tool. */
  requiredPermission: Permission;
  /** Tools with side effects outside METIS require human approval by default. */
  sideEffects: boolean;
}
