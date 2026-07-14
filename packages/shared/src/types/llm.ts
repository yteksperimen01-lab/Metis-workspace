export type LLMProvider =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'deepseek'
  | 'mistral'
  | 'grok'
  | 'openrouter';

export const LLM_PROVIDERS: LLMProvider[] = [
  'openai',
  'anthropic',
  'google',
  'deepseek',
  'mistral',
  'grok',
  'openrouter',
];

export interface LLMRequest {
  provider: LLMProvider;
  model: string;
  temperature: number;
  system?: string;
  prompt: string;
  maxTokens?: number;
}

export interface LLMResponse {
  provider: LLMProvider;
  model: string;
  content: string;
  inputTokens: number;
  outputTokens: number;
}
