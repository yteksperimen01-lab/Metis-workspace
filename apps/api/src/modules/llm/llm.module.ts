import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { LLM_PROVIDERS, LLMProvider, LLMRequest, LLMResponse } from '@metis/shared';

const PROVIDER_ENV: Record<LLMProvider, string> = {
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  google: 'GOOGLE_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  mistral: 'MISTRAL_API_KEY',
  grok: 'GROK_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
};

export interface ProviderStatus {
  provider: LLMProvider;
  configured: boolean;
}

/**
 * Provider-agnostic LLM gateway. Real provider adapters (OpenAI, Anthropic,
 * Google, ...) implement `complete()`; without an API key the gateway returns
 * a clearly-marked simulated response so the platform can be exercised
 * end-to-end offline.
 */
@Injectable()
export class LlmService {
  providers(): ProviderStatus[] {
    return LLM_PROVIDERS.map((provider) => ({
      provider,
      configured: Boolean(process.env[PROVIDER_ENV[provider]]),
    }));
  }

  isConfigured(provider: LLMProvider): boolean {
    return Boolean(process.env[PROVIDER_ENV[provider]]);
  }

  async complete(request: LLMRequest): Promise<LLMResponse> {
    // Adapter dispatch lands with the provider SDK integrations; the alpha
    // always answers with a deterministic simulated completion.
    return {
      provider: request.provider,
      model: request.model,
      content: `[simulated:${request.provider}/${request.model}] ${request.prompt.slice(0, 200)}`,
      inputTokens: Math.ceil(request.prompt.length / 4),
      outputTokens: 50,
    };
  }
}

@Controller('llm')
export class LlmController {
  constructor(private readonly llm: LlmService) {}

  @Get('providers')
  providers(): ProviderStatus[] {
    return this.llm.providers();
  }
}

@Module({
  controllers: [LlmController],
  providers: [LlmService],
  exports: [LlmService],
})
export class LlmModule {}
