import type { AIProvider, ChatMessage, ChatOptions } from '../types/index.js';

export type AIProviderType = 'openai-compatible' | 'anthropic-compatible';

export class OpenAICompatibleProvider implements AIProvider {
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private model: string
  ) {}

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const endpoint = `${this.baseUrl}/chat/completions`.replace(/\/$/, '');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.max_tokens ?? 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI-compatible API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? '';
  }

  getModel(): string {
    return this.model;
  }
}

export class AnthropicCompatibleProvider implements AIProvider {
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private model: string
  ) {}

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const endpoint = `${this.baseUrl}/messages`.replace(/\/$/, '');

    const systemMessage = messages.find(m => m.role === 'system')?.content || '';
    const conversationMessages = messages.filter(m => m.role !== 'system');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: options?.max_tokens ?? 2000,
        temperature: options?.temperature ?? 0.7,
        system: systemMessage || undefined,
        messages: conversationMessages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic-compatible API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const textBlock = data.content?.find((c: any) => c.type === 'text');
    return textBlock?.text ?? data.content?.[0]?.text ?? '';
  }

  getModel(): string {
    return this.model;
  }
}

export function createProvider(
  providerType: AIProviderType,
  baseUrl: string,
  apiKey: string,
  model: string
): AIProvider {
  switch (providerType) {
    case 'anthropic-compatible':
      return new AnthropicCompatibleProvider(baseUrl, apiKey, model);
    case 'openai-compatible':
    default:
      return new OpenAICompatibleProvider(baseUrl, apiKey, model);
  }
}
