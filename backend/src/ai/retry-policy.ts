import { LlmHttpError } from '../lib/llm-error';

const MAX_ATTEMPTS = 2;
const MAX_DELAY_MS = 5000;
const DEFAULT_DELAY_MS = 2000;

export function resolveRetryDelay(
  error: unknown,
  attempt: number,
  hasEmittedContent: boolean,
): number | null {
  if (
    !Number.isInteger(attempt) ||
    attempt < 1 ||
    attempt >= MAX_ATTEMPTS ||
    hasEmittedContent
  ) {
    return null;
  }

  if (
    !(error instanceof LlmHttpError) ||
    (error.status !== 429 && error.status !== 503)
  ) {
    return null;
  }

  const delay = error.retryAfterMs ?? DEFAULT_DELAY_MS;

  if (
    !Number.isFinite(delay) ||
    delay < 0 ||
    delay > MAX_DELAY_MS
  ) {
    return null;
  }

  return delay;
}
