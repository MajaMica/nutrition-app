export const SUPPORT_MESSAGE_MAX_LENGTH = 2000;

export type SupportMessageInput = {
  body: string;
};

export type SupportMessageParseResult =
  | { ok: true; value: SupportMessageInput }
  | { ok: false; error: string };

export function parseSupportMessage(body: unknown): SupportMessageParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const value = (body as Record<string, unknown>).body;

  if (typeof value !== 'string') {
    return { ok: false, error: 'Message is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: 'Message is required' };
  }

  if (trimmed.length > SUPPORT_MESSAGE_MAX_LENGTH) {
    return { ok: false, error: 'Message is too long' };
  }

  return { ok: true, value: { body: trimmed } };
}

export function parseBeforeDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.length === 0) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}
