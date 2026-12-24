export const NOTIFICATION_CATEGORIES = ['support', 'consultation'] as const;

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export const NOTIFICATION_LANGUAGES = ['sr', 'en'] as const;

export type NotificationLanguage = (typeof NOTIFICATION_LANGUAGES)[number];

export const PUSH_PLATFORMS = ['ios', 'android'] as const;

export type PushPlatform = (typeof PUSH_PLATFORMS)[number];

export const MAX_PUSH_DEVICES_PER_USER = 10;

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_PUSH_CHUNK_SIZE = 100;
const EXPO_PUSH_TIMEOUT_MS = 5000;

export type NotificationPreferences = Record<NotificationCategory, boolean>;

export type NotificationRoute =
  | { type: 'support' }
  | { type: 'consultation'; consultationId: string };

export type NotificationContent = {
  title: string;
  body: string;
  data: NotificationRoute;
};

export type LocalizedNotification = Record<
  NotificationLanguage,
  NotificationContent
>;

export type ConsultationNotificationEvent =
  | 'accepted'
  | 'message'
  | 'scheduled'
  | 'completed'
  | 'cancelled';

export type PushDeviceRegistrationInput = {
  token: string;
  platform: PushPlatform;
  language: NotificationLanguage;
};

export type NotificationPreferenceUpdateInput = {
  category: NotificationCategory;
  enabled: boolean;
};

export type PushDeviceTarget = {
  token: string;
  language: string;
};

export type ExpoPushMessage = {
  to: string;
  title: string;
  body: string;
  data: NotificationRoute;
  sound: 'default';
  channelId: 'default';
};

export type PushFetch = (
  input: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: string;
    signal: AbortSignal;
  }
) => Promise<Response>;

export type ExpoPushDeliveryResult = {
  invalidTokens: string[];
  failedTickets: number;
};

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const defaultFetch: PushFetch = (input, init) => fetch(input, init);

export function isNotificationCategory(
  value: unknown
): value is NotificationCategory {
  return (
    typeof value === 'string' &&
    (NOTIFICATION_CATEGORIES as readonly string[]).includes(value)
  );
}

export function isNotificationLanguage(
  value: unknown
): value is NotificationLanguage {
  return (
    typeof value === 'string' &&
    (NOTIFICATION_LANGUAGES as readonly string[]).includes(value)
  );
}

export function isPushPlatform(value: unknown): value is PushPlatform {
  return (
    typeof value === 'string' &&
    (PUSH_PLATFORMS as readonly string[]).includes(value)
  );
}

export function normalizeNotificationLanguage(
  value: string
): NotificationLanguage {
  return value === 'en' ? 'en' : 'sr';
}

export function isExpoPushToken(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^(?:ExponentPushToken|ExpoPushToken)\[[^\s\]]{8,200}\]$/.test(value)
  );
}

export function parsePushDeviceRegistration(
  body: unknown
): ParseResult<PushDeviceRegistrationInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const token = typeof body.token === 'string' ? body.token.trim() : null;

  if (!isExpoPushToken(token)) {
    return { ok: false, error: 'Invalid push token' };
  }

  if (!isPushPlatform(body.platform)) {
    return { ok: false, error: 'Invalid platform' };
  }

  if (!isNotificationLanguage(body.language)) {
    return { ok: false, error: 'Invalid language' };
  }

  return {
    ok: true,
    value: {
      token,
      platform: body.platform,
      language: body.language,
    },
  };
}

export function parsePushDeviceToken(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const token = value.trim();

  return isExpoPushToken(token) ? token : null;
}

export function parsePushDeviceRemoval(
  body: unknown
): ParseResult<{ token: string }> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const token = parsePushDeviceToken(body.token);

  if (!token) {
    return { ok: false, error: 'Invalid push token' };
  }

  return { ok: true, value: { token } };
}

export function parseNotificationPreferenceUpdate(
  body: unknown
): ParseResult<NotificationPreferenceUpdateInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  if (!isNotificationCategory(body.category)) {
    return { ok: false, error: 'Invalid category' };
  }

  if (typeof body.enabled !== 'boolean') {
    return { ok: false, error: 'Invalid enabled value' };
  }

  return {
    ok: true,
    value: {
      category: body.category,
      enabled: body.enabled,
    },
  };
}

export function buildNotificationPreferences(
  overrides: readonly { category: string; enabled: boolean }[]
): NotificationPreferences {
  const preferences: NotificationPreferences = {
    support: true,
    consultation: true,
  };

  for (const override of overrides) {
    if (isNotificationCategory(override.category)) {
      preferences[override.category] = override.enabled;
    }
  }

  return preferences;
}

export function buildSupportReplyNotification(): LocalizedNotification {
  return {
    sr: {
      title: 'Nova poruka',
      body: 'Stigao je novi odgovor od podrške.',
      data: { type: 'support' },
    },
    en: {
      title: 'New message',
      body: 'A new reply from support has arrived.',
      data: { type: 'support' },
    },
  };
}

export function buildConsultationNotification(
  event: ConsultationNotificationEvent,
  consultationId: string
): LocalizedNotification {
  const data: NotificationRoute = {
    type: 'consultation',
    consultationId,
  };

  const copies: Record<
    ConsultationNotificationEvent,
    {
      sr: { title: string; body: string };
      en: { title: string; body: string };
    }
  > = {
    accepted: {
      sr: {
        title: 'Konsultacija je prihvaćena',
        body: 'Chat je otvoren. Možeš da pošalješ poruku.',
      },
      en: {
        title: 'Consultation accepted',
        body: 'The chat is open. You can send a message.',
      },
    },
    message: {
      sr: {
        title: 'Nova poruka u konsultaciji',
        body: 'Konsultant je poslao novu poruku.',
      },
      en: {
        title: 'New consultation message',
        body: 'The consultant sent a new message.',
      },
    },
    scheduled: {
      sr: {
        title: 'Termin je zakazan',
        body: 'Admin je potvrdio termin tvoje konsultacije.',
      },
      en: {
        title: 'Consultation scheduled',
        body: 'The admin confirmed your consultation time.',
      },
    },
    completed: {
      sr: {
        title: 'Konsultacija je završena',
        body: 'Konsultacija je završena.',
      },
      en: {
        title: 'Consultation completed',
        body: 'The consultation has ended.',
      },
    },
    cancelled: {
      sr: {
        title: 'Konsultacija je otkazana',
        body: 'Admin je otkazao konsultaciju.',
      },
      en: {
        title: 'Consultation cancelled',
        body: 'The admin cancelled the consultation.',
      },
    },
  };

  const copy = copies[event];

  return {
    sr: { ...copy.sr, data },
    en: { ...copy.en, data },
  };
}

export function createExpoPushMessages(
  devices: readonly PushDeviceTarget[],
  notification: LocalizedNotification
): ExpoPushMessage[] {
  return devices.map((device) => {
    const language = normalizeNotificationLanguage(device.language);
    const content = notification[language];

    return {
      to: device.token,
      title: content.title,
      body: content.body,
      data: content.data,
      sound: 'default',
      channelId: 'default',
    };
  });
}

export async function sendExpoPushMessages(
  messages: readonly ExpoPushMessage[],
  fetchImpl: PushFetch = defaultFetch
): Promise<ExpoPushDeliveryResult> {
  const invalidTokens = new Set<string>();
  let failedTickets = 0;

  for (
    let start = 0;
    start < messages.length;
    start += EXPO_PUSH_CHUNK_SIZE
  ) {
    const chunk = messages.slice(start, start + EXPO_PUSH_CHUNK_SIZE);
    const response = await fetchImpl(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(chunk),
      signal: AbortSignal.timeout(EXPO_PUSH_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Expo push request failed with status ${response.status}`);
    }

    let payload: unknown;

    try {
      payload = await response.json();
    } catch {
      throw new Error('Expo push response was not valid JSON');
    }

    const tickets = parseTickets(payload);

    if (!tickets || tickets.length !== chunk.length) {
      throw new Error('Expo push response had an unexpected shape');
    }

    for (let index = 0; index < tickets.length; index += 1) {
      const ticket = tickets[index];

      if (!isRecord(ticket) || typeof ticket.status !== 'string') {
        throw new Error('Expo push ticket had an unexpected shape');
      }

      if (ticket.status === 'ok') continue;

      if (ticket.status !== 'error') {
        throw new Error('Expo push ticket had an unexpected status');
      }

      failedTickets += 1;

      if (
        isRecord(ticket.details) &&
        ticket.details.error === 'DeviceNotRegistered'
      ) {
        invalidTokens.add(chunk[index].to);
      }
    }
  }

  return {
    invalidTokens: [...invalidTokens],
    failedTickets,
  };
}

function parseTickets(payload: unknown): unknown[] | null {
  if (!isRecord(payload)) return null;

  if (Array.isArray(payload.data)) return payload.data;
  if (isRecord(payload.data)) return [payload.data];

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
