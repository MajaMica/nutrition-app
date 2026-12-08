export class LlmHttpError extends Error {
  constructor(
    readonly status: number,
    readonly retryAfterMs: number | null,
  ) {
    super(`LLM ${status}: Provider request failed`);
    this.name = 'LlmHttpError';
  }
}

export function parseRetryAfter(
  value: string | null,
  now = Date.now(),
): number | null {
  if (value === null || value.trim() === '') {
    return null;
  }

  const normalized = value.trim();

  if (/^\d+$/.test(normalized)) {
    const milliseconds = Number(normalized) * 1000;

    return Number.isSafeInteger(milliseconds)
      ? milliseconds
      : null;
  }

  const timestamp = Date.parse(normalized);

  if (!Number.isFinite(timestamp)) {
    return null;
  }

  return Math.max(0, timestamp - now);
}
