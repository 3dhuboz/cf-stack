export type Message = { role: 'user' | 'assistant' | 'system'; content: string };

export interface ChatOptions {
  apiKey: string;
  model?: string;
  systemPrompt?: string;
  maxTokens?: number;
}

export const MODELS = {
  free: 'meta-llama/llama-3.3-70b-instruct:free',
  fast: 'groq/llama-3.1-8b-instant',
  smart: 'anthropic/claude-3.5-haiku',
  best: 'anthropic/claude-3.5-sonnet',
} as const;

export async function chat(messages: Message[], options: ChatOptions): Promise<string> {
  const body = {
    model: options.model ?? MODELS.free,
    messages: options.systemPrompt
      ? [{ role: 'system' as const, content: options.systemPrompt }, ...messages]
      : messages,
    max_tokens: options.maxTokens ?? 1024,
  };

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://cf-stack.pages.dev',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${err}`);
  }

  const data = await res.json() as { choices: { message: { content: string } }[] };
  return data.choices?.[0]?.message?.content ?? '';
}
