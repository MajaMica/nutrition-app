import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SUPPORT_MESSAGE_MAX_LENGTH,
  parseBeforeDate,
  parseSupportMessage,
} from '../lib/support';

test('accepts and trims a support message', () => {
  const result = parseSupportMessage({ body: '  Hello  ' });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.body, 'Hello');
  }
});

test('rejects empty or malformed support messages', () => {
  for (const body of [
    null,
    [],
    'text',
    {},
    { body: 42 },
    { body: '' },
    { body: '   ' },
  ]) {
    assert.equal(parseSupportMessage(body).ok, false);
  }
});

test('accepts a message at the maximum length', () => {
  const result = parseSupportMessage({
    body: 'a'.repeat(SUPPORT_MESSAGE_MAX_LENGTH),
  });
  assert.equal(result.ok, true);
});

test('rejects a message above the maximum length', () => {
  const result = parseSupportMessage({
    body: 'a'.repeat(SUPPORT_MESSAGE_MAX_LENGTH + 1),
  });
  assert.equal(result.ok, false);
});

test('parses a valid before date', () => {
  const value = '2026-06-01T12:00:00.000Z';
  const result = parseBeforeDate(value);
  assert.equal(result instanceof Date, true);
  if (result instanceof Date) {
    assert.equal(result.toISOString(), value);
  }
});

test('rejects invalid before dates', () => {
  for (const value of [null, 42, '', 'not-a-date', ['2026-06-01']]) {
    assert.equal(parseBeforeDate(value), null);
  }
});

test('treats a missing before date as undefined', () => {
  assert.equal(parseBeforeDate(undefined), undefined);
});
