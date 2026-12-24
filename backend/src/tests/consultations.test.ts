import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConsultationOpenKey,
  getConsultationPaymentProvider,
  parseConsultationRequest,
  parseConsultationSchedule,
  parseContactPhone,
  parseMeetingLink,
} from '../lib/consultations';

const now = new Date('2026-06-01T12:00:00.000Z');
const future = '2026-06-02T12:00:00.000Z';
const past = '2026-05-01T12:00:00.000Z';

test('accepts a chat consultation request', () => {
  const result = parseConsultationRequest({ channel: 'chat' }, now);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, { channel: 'chat' });
  }
});

test('rejects malformed consultation requests', () => {
  for (const body of [
    null,
    [],
    'chat',
    {},
    { channel: 'call' },
    { channel: 'whatsapp' },
  ]) {
    assert.equal(parseConsultationRequest(body, now).ok, false);
  }
});

test('normalizes a valid phone number', () => {
  assert.equal(parseContactPhone('+381 60/123-4567'), '+381601234567');
  assert.equal(parseContactPhone('(060) 123.4567'), '0601234567');
  assert.equal(parseContactPhone('12345'), null);
  assert.equal(parseContactPhone('+381abc1234567'), null);
  assert.equal(parseContactPhone(null), null);
});

test('accepts a call request with phone and a future time', () => {
  const result = parseConsultationRequest(
    {
      channel: 'whatsapp',
      contactPhone: '+381 60 123 4567',
      proposedAt: future,
    },
    now
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, {
      channel: 'whatsapp',
      contactPhone: '+381601234567',
      proposedAt: new Date(future),
    });
  }
});

test('requires a phone number for whatsapp and viber calls', () => {
  for (const channel of ['whatsapp', 'viber']) {
    assert.equal(
      parseConsultationRequest(
        { channel, proposedAt: future },
        now
      ).ok,
      false
    );
  }
});

test('accepts a meet request without a phone number', () => {
  const result = parseConsultationRequest(
    { channel: 'meet', proposedAt: future },
    now
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, {
      channel: 'meet',
      proposedAt: new Date(future),
    });
  }
});

test('rejects past or invalid preferred times', () => {
  for (const proposedAt of [past, 'not-a-date', 123, null]) {
    assert.equal(
      parseConsultationRequest(
        { channel: 'meet', proposedAt },
        now
      ).ok,
      false
    );
  }
});

test('parses a valid call schedule', () => {
  const result = parseConsultationSchedule(
    { scheduledAt: future },
    now
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, {
      scheduledAt: new Date(future),
      meetingLink: null,
    });
  }
});

test('parses a valid google meet link', () => {
  const link = 'https://meet.google.com/abc-defg-hij';

  assert.equal(parseMeetingLink(link), link);
  assert.equal(parseMeetingLink('https://example.com/abc'), null);
  assert.equal(parseMeetingLink('http://meet.google.com/abc'), null);
  assert.equal(parseMeetingLink('https://meet.google.com/'), null);
  assert.equal(parseMeetingLink(null), null);

  const result = parseConsultationSchedule(
    { scheduledAt: future, meetingLink: link },
    now
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.meetingLink, link);
  }
});

test('rejects invalid call schedules and meeting links', () => {
  for (const body of [
    null,
    {},
    { scheduledAt: past },
    { scheduledAt: 'not-a-date' },
    { scheduledAt: future, meetingLink: 'https://example.com/call' },
  ]) {
    assert.equal(parseConsultationSchedule(body, now).ok, false);
  }
});

test('builds separate open keys for chat and calls', () => {
  assert.equal(buildConsultationOpenKey('user-1', 'chat'), 'user-1:chat');
  assert.equal(
    buildConsultationOpenKey('user-1', 'whatsapp'),
    'user-1:call'
  );
  assert.equal(buildConsultationOpenKey('user-1', 'meet'), 'user-1:call');
});

test('enables only the explicit mock payment provider', () => {
  const previous = process.env.CONSULTATION_PAYMENT_PROVIDER;

  process.env.CONSULTATION_PAYMENT_PROVIDER = 'mock';
  assert.equal(getConsultationPaymentProvider(), 'mock');

  process.env.CONSULTATION_PAYMENT_PROVIDER = 'google_play';
  assert.equal(getConsultationPaymentProvider(), null);

  delete process.env.CONSULTATION_PAYMENT_PROVIDER;
  assert.equal(getConsultationPaymentProvider(), null);

  if (previous === undefined) {
    delete process.env.CONSULTATION_PAYMENT_PROVIDER;
  } else {
    process.env.CONSULTATION_PAYMENT_PROVIDER = previous;
  }
});
