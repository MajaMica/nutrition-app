import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';

export interface ChatRequest {
  message: string;
  lang: AiLanguage;
  history: LlmMessage[];
}

export type ValidationResult =
  | { valid: true; data: ChatRequest }
  | { valid: false; error: string };

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_MESSAGE_LENGTH = 8000;
const MAX_HISTORY_LENGTH = 24000;

export function validateChatRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Invalid request body' };
  }

  const input = body as Record<string, unknown>;

  if (typeof input.message !== 'string') {
    return { valid: false, error: 'Message is required' };
  }

  const message = input.message.trim();

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return { valid: false, error: 'Invalid message length' };
  }

  const lang: AiLanguage = input.lang === 'en' ? 'en' : 'sr';

  if (input.history !== undefined && !Array.isArray(input.history)) {
    return { valid: false, error: 'Invalid conversation history' };
  }

  const rawHistory = Array.isArray(input.history)
    ? input.history.slice(-MAX_HISTORY_MESSAGES)
    : [];

  const history: LlmMessage[] = [];
  let totalLength = 0;

  for (const item of rawHistory) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, error: 'Invalid history message' };
    }

    const entry = item as Record<string, unknown>;

    if (entry.role !== 'user' && entry.role !== 'assistant') {
      return { valid: false, error: 'Invalid message role' };
    }

    if (
      typeof entry.content !== 'string' ||
      !entry.content.trim() ||
      entry.content.length > MAX_HISTORY_MESSAGE_LENGTH
    ) {
      return { valid: false, error: 'Invalid message content' };
    }

    totalLength += entry.content.length;

    if (totalLength > MAX_HISTORY_LENGTH) {
      return { valid: false, error: 'Conversation history too long' };
    }

    history.push({
      role: entry.role,
      content: entry.content.trim(),
    });
  }

  return {
    valid: true,
    data: { message, lang, history },
  };
}
