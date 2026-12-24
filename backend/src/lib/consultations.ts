export const CONSULTATION_CHANNELS = [
  'chat',
  'whatsapp',
  'viber',
  'meet',
] as const;

export type ConsultationChannel = (typeof CONSULTATION_CHANNELS)[number];

export const CONSULTATION_CALL_CHANNELS = [
  'whatsapp',
  'viber',
  'meet',
] as const;

export type ConsultationCallChannel =
  (typeof CONSULTATION_CALL_CHANNELS)[number];

export const CONSULTATION_CHAT_MESSAGE_LIMIT = 15;
export const CONSULTATION_PRICE_CENTS = 500;
export const CONSULTATION_CURRENCY = 'EUR';

export type ConsultationPaymentProvider = 'mock';

export function getConsultationPaymentProvider(): ConsultationPaymentProvider | null {
  return process.env.CONSULTATION_PAYMENT_PROVIDER === 'mock' ? 'mock' : null;
}

export function isConsultationChannel(
  value: unknown
): value is ConsultationChannel {
  return (
    typeof value === 'string' &&
    (CONSULTATION_CHANNELS as readonly string[]).includes(value)
  );
}

export function isConsultationCallChannel(
  value: unknown
): value is ConsultationCallChannel {
  return (
    typeof value === 'string' &&
    (CONSULTATION_CALL_CHANNELS as readonly string[]).includes(value)
  );
}

export function buildConsultationOpenKey(
  userId: string,
  channel: ConsultationChannel
): string {
  return `${userId}:${channel === 'chat' ? 'chat' : 'call'}`;
}

export function parseContactPhone(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const compact = value.trim().replace(/[\s\-().\/]/g, '');

  if (!/^\+?\d{7,15}$/.test(compact)) return null;

  return compact;
}

export function parseMeetingLink(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();

  let url: URL;

  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' || url.hostname !== 'meet.google.com') {
    return null;
  }

  if (!url.pathname || url.pathname === '/') return null;

  return trimmed;
}

export type ConsultationRequestInput =
  | { channel: 'chat' }
  | {
      channel: 'whatsapp' | 'viber';
      contactPhone: string;
      proposedAt: Date;
    }
  | { channel: 'meet'; proposedAt: Date };

export type ConsultationRequestResult =
  | { ok: true; value: ConsultationRequestInput }
  | { ok: false; error: string };

export function parseConsultationRequest(
  body: unknown,
  now: Date = new Date()
): ConsultationRequestResult {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const channel = body.channel;

  if (!isConsultationChannel(channel)) {
    return { ok: false, error: 'Invalid channel' };
  }

  if (channel === 'chat') {
    return { ok: true, value: { channel } };
  }

  const proposedAt = parseFutureDate(body.proposedAt, now);

  if (!proposedAt) {
    return { ok: false, error: 'Invalid preferred time' };
  }

  if (channel === 'meet') {
    return { ok: true, value: { channel, proposedAt } };
  }

  const contactPhone = parseContactPhone(body.contactPhone);

  if (!contactPhone) {
    return { ok: false, error: 'Invalid phone number' };
  }

  return { ok: true, value: { channel, contactPhone, proposedAt } };
}

export type ConsultationScheduleInput = {
  scheduledAt: Date;
  meetingLink: string | null;
};

export type ConsultationScheduleResult =
  | { ok: true; value: ConsultationScheduleInput }
  | { ok: false; error: string };

export function parseConsultationSchedule(
  body: unknown,
  now: Date = new Date()
): ConsultationScheduleResult {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const scheduledAt = parseFutureDate(body.scheduledAt, now);

  if (!scheduledAt) {
    return { ok: false, error: 'Invalid scheduled time' };
  }

  let meetingLink: string | null = null;

  if (body.meetingLink !== undefined && body.meetingLink !== null) {
    const parsedLink = parseMeetingLink(body.meetingLink);

    if (!parsedLink) {
      return { ok: false, error: 'Invalid meeting link' };
    }

    meetingLink = parsedLink;
  }

  return { ok: true, value: { scheduledAt, meetingLink } };
}

function parseFutureDate(value: unknown, now: Date): Date | null {
  if (typeof value !== 'string') return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime()) || date.getTime() <= now.getTime()) {
    return null;
  }

  return date;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
