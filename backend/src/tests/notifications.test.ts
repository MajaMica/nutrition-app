import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConsultationNotification,
  buildNotificationPreferences,
  buildSupportReplyNotification,
  createExpoPushMessages,
  isExpoPushToken,
  normalizeNotificationLanguage,
  parseNotificationPreferenceUpdate,
  parsePushDeviceRemoval,
  parsePushDeviceRegistration,
  parsePushDeviceToken,
  sendExpoPushMessages,
  type ConsultationNotificationEvent,
  type ExpoPushMessage,
  type PushFetch,
} from '../lib/notifications';

const tokenA = 'ExponentPushToken[aaaaaaaaaaaaaaaaaaaa]';
const tokenB = 'ExponentPushToken[bbbbbbbbbbbbbbbbbbbb]';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function messagesFor(tokens: string[]): ExpoPushMessage[] {
  return tokens.map((token) => ({
    to: token,
    title: 'Title',
    body: 'Body',
    data: { type: 'support' },
    sound: 'default',
    channelId: 'default',
  }));
}

test('accepts a valid push device registration', () => {
  const result = parsePushDeviceRegistration({
    token: tokenA,
    platform: 'android',
    language: 'sr',
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, {
      token: tokenA,
      platform: 'android',
      language: 'sr',
    });
  }
});

test('accepts the ExpoPushToken prefix and trims whitespace', () => {
  const result = parsePushDeviceRegistration({
    token: '  ExpoPushToken[abcdefgh12345678]  ',
    platform: 'ios',
    language: 'en',
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.token, 'ExpoPushToken[abcdefgh12345678]');
  }
});

test('rejects malformed push device registrations', () => {
  const invalidBodies: unknown[] = [
    null,
    [],
    {},
    { token: 'not-a-token', platform: 'android', language: 'sr' },
    { token: tokenA, platform: 'web', language: 'sr' },
    { token: tokenA, platform: 'android', language: 'de' },
    { token: tokenA, platform: 'android' },
  ];

  for (const body of invalidBodies) {
    assert.equal(parsePushDeviceRegistration(body).ok, false);
  }
});

test('parses push tokens only in a recognized format', () => {
  assert.equal(isExpoPushToken(tokenA), true);
  assert.equal(isExpoPushToken('ExpoPushToken[abcdefghij]'), true);
  assert.equal(isExpoPushToken('ExponentPushToken[abc.def~ghi]'), true);
  assert.equal(isExpoPushToken('ExponentPushToken[]'), false);
  assert.equal(isExpoPushToken('ExponentPushToken[short]'), false);
  assert.equal(isExpoPushToken('ExponentPushToken[invalid token]'), false);
  assert.equal(parsePushDeviceToken(` ${tokenA} `), tokenA);
  assert.equal(parsePushDeviceToken('nope'), null);
  assert.deepEqual(parsePushDeviceRemoval({ token: tokenA }), {
    ok: true,
    value: { token: tokenA },
  });
  assert.equal(parsePushDeviceRemoval({ token: 'nope' }).ok, false);
});

test('parses notification preference updates', () => {
  assert.deepEqual(
    parseNotificationPreferenceUpdate({
      category: 'consultation',
      enabled: false,
    }),
    { ok: true, value: { category: 'consultation', enabled: false } }
  );

  for (const body of [
    null,
    [],
    {},
    { category: 'news', enabled: true },
    { category: 'support', enabled: 'false' },
  ]) {
    assert.equal(parseNotificationPreferenceUpdate(body).ok, false);
  }
});

test('defaults missing notification preferences to enabled', () => {
  assert.deepEqual(buildNotificationPreferences([]), {
    support: true,
    consultation: true,
  });

  assert.deepEqual(
    buildNotificationPreferences([
      { category: 'support', enabled: false },
      { category: 'unknown', enabled: false },
    ]),
    { support: false, consultation: true }
  );
});

test('falls back to Serbian for unknown languages', () => {
  assert.equal(normalizeNotificationLanguage('en'), 'en');
  assert.equal(normalizeNotificationLanguage('sr'), 'sr');
  assert.equal(normalizeNotificationLanguage('de'), 'sr');
});

test('builds localized support reply notifications', () => {
  const notification = buildSupportReplyNotification();

  assert.equal(notification.sr.title, 'Nova poruka');
  assert.equal(notification.en.title, 'New message');
  assert.deepEqual(notification.sr.data, { type: 'support' });
  assert.deepEqual(notification.en.data, { type: 'support' });
});

test('builds localized notifications for every consultation event', () => {
  const events: ConsultationNotificationEvent[] = [
    'accepted',
    'message',
    'scheduled',
    'completed',
    'cancelled',
  ];

  for (const event of events) {
    const notification = buildConsultationNotification(event, 'consultation-1');

    for (const language of ['sr', 'en'] as const) {
      assert.equal(notification[language].title.length > 0, true);
      assert.equal(notification[language].body.length > 0, true);
      assert.deepEqual(notification[language].data, {
        type: 'consultation',
        consultationId: 'consultation-1',
      });
    }
  }
});

test('creates one Expo message per device using the device language', () => {
  const messages = createExpoPushMessages(
    [
      { token: tokenA, language: 'en' },
      { token: tokenB, language: 'sr' },
      { token: 'ExponentPushToken[cccccccccccccccccccc]', language: 'de' },
    ],
    buildSupportReplyNotification()
  );

  assert.equal(messages.length, 3);
  assert.equal(messages[0].to, tokenA);
  assert.equal(messages[0].title, 'New message');
  assert.equal(messages[1].title, 'Nova poruka');
  assert.equal(messages[2].title, 'Nova poruka');
  assert.equal(messages[0].channelId, 'default');
  assert.equal(messages[0].sound, 'default');
});

test('sends push messages and returns successful tickets', async () => {
  const calls: string[] = [];
  const fetchImpl: PushFetch = async (url, init) => {
    calls.push(url);
    const body = JSON.parse(init.body) as ExpoPushMessage[];

    return jsonResponse({
      data: body.map((_message, index) => ({
        status: 'ok',
        id: `ticket-${index}`,
      })),
    });
  };

  const result = await sendExpoPushMessages(
    messagesFor([tokenA, tokenB]),
    fetchImpl
  );

  assert.deepEqual(result, { invalidTokens: [], failedTickets: 0 });
  assert.deepEqual(calls, ['https://exp.host/--/api/v2/push/send']);
});

test('reports unregistered devices and other ticket errors', async () => {
  const fetchImpl: PushFetch = async () =>
    jsonResponse({
      data: [
        {
          status: 'error',
          details: { error: 'DeviceNotRegistered' },
        },
        {
          status: 'error',
          details: { error: 'MessageTooBig' },
        },
      ],
    });

  const result = await sendExpoPushMessages(
    messagesFor([tokenA, tokenB]),
    fetchImpl
  );

  assert.deepEqual(result, {
    invalidTokens: [tokenA],
    failedTickets: 2,
  });
});

test('rejects a non-successful Expo response', async () => {
  const fetchImpl: PushFetch = async () => jsonResponse({ errors: [] }, 500);

  await assert.rejects(
    sendExpoPushMessages(messagesFor([tokenA]), fetchImpl),
    /Expo push request failed/
  );
});

test('rejects malformed Expo push tickets', async () => {
  const fetchImpl: PushFetch = async () =>
    jsonResponse({ data: [{ status: 'ok' }] });

  await assert.rejects(
    sendExpoPushMessages(messagesFor([tokenA, tokenB]), fetchImpl),
    /unexpected shape/
  );
});

test('splits messages into batches of at most one hundred', async () => {
  const sizes: number[] = [];
  const tokens = Array.from(
    { length: 101 },
    (_value, index) =>
      `ExponentPushToken[${String(index).padStart(8, '0')}]`
  );
  const fetchImpl: PushFetch = async (_url, init) => {
    const body = JSON.parse(init.body) as ExpoPushMessage[];
    sizes.push(body.length);

    return jsonResponse({
      data: body.map((_message, index) => ({ status: 'ok', id: `t-${index}` })),
    });
  };

  const result = await sendExpoPushMessages(messagesFor(tokens), fetchImpl);

  assert.deepEqual(result, { invalidTokens: [], failedTickets: 0 });
  assert.deepEqual(sizes, [100, 1]);
});
