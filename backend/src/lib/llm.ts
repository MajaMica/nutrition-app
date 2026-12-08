import { LlmHttpError, parseRetryAfter } from './llm-error';

export type LlmRole = 'system' | 'user' | 'assistant';

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmStreamOptions {
  messages: LlmMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

const PROVIDER = process.env.LLM_PROVIDER ?? 'ollama';
const BASE_URL = process.env.LLM_BASE_URL ?? 'http://localhost:11434/v1';
const API_KEY = process.env.LLM_API_KEY ?? 'ollama';
const MODEL = process.env.LLM_MODEL ?? 'qwen2.5:7b';

const MOCK_WORDS =
  'Ovo je probni odgovor bez modela. Streaming radi ako se reci pojavljuju jedna po jedna.';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function llmConfig() {
  return { provider: PROVIDER, baseUrl: BASE_URL, model: MODEL };
}

async function* mockStream(): AsyncGenerator<string> {
  for (const word of MOCK_WORDS.split(' ')) {
    await sleep(80);
    yield word + ' ';
  }
}

export async function* streamChat(options: LlmStreamOptions): AsyncGenerator<string> {
  if (PROVIDER === 'mock') {
    yield* mockStream();
    return;
  }

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: options.messages,
      temperature: options.temperature ?? 0.3,
      max_tokens: options.maxTokens ?? 2048,
      stream: true,
    }),
    signal: options.signal,
  });

  if (!response.ok) {
    const retryAfterMs = parseRetryAfter(
      response.headers.get('Retry-After'),
    );

    await response.body?.cancel().catch(() => {});

    throw new LlmHttpError(
      response.status,
      retryAfterMs,
    );
  }

  if (!response.body) {
    throw new Error('LLM_STREAM_INCOMPLETE');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finishReason: string | null = null;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();

        if (!trimmed.startsWith('data:')) continue;

        const payload = trimmed.slice(5).trim();

        if (!payload) continue;

        if (payload === '[DONE]') {
          if (finishReason !== 'stop') {
            throw new Error(
              `LLM_INCOMPLETE: ${finishReason ?? 'unknown'}`
            );
          }

          return;
        }

        const parsed = JSON.parse(payload);

        if (parsed.error) {
          throw new Error('LLM_PROVIDER_ERROR');
        }

        const choice = parsed?.choices?.[0];

        if (typeof choice?.finish_reason === 'string') {
          finishReason = choice.finish_reason;
        }

        const delta = choice?.delta?.content;

        if (typeof delta === 'string' && delta.length > 0) {
          yield delta;
        }
      }
    }

    throw new Error('LLM_STREAM_INCOMPLETE');
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
