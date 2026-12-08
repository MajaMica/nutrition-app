import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LlmHttpError,
  parseRetryAfter,
} from '../../lib/llm-error';

test('preserves provider HTTP status', () => {
  const error = new LlmHttpError(429, 2000);

  assert.equal(error.status, 429);
  assert.equal(error.retryAfterMs, 2000);
  assert.equal(error.name, 'LlmHttpError');
  assert.ok(error instanceof Error);
});

test('parses retry delay in seconds', () => {
  assert.equal(parseRetryAfter('3'), 3000);
});

test('parses zero retry delay', () => {
  assert.equal(parseRetryAfter('0'), 0);
});

test('handles surrounding whitespace', () => {
  assert.equal(parseRetryAfter(' 5 '), 5000);
});

test('parses HTTP date', () => {
  const now = Date.parse('2026-12-08T12:00:00Z');

  assert.equal(
    parseRetryAfter('Tue, 08 Dec 2026 12:00:10 GMT', now),
    10000,
  );
});

test('handles expired retry date', () => {
  const now = Date.parse('2026-12-08T12:00:00Z');

  assert.equal(
    parseRetryAfter('Tue, 08 Dec 2026 11:59:00 GMT', now),
    0,
  );
});

test('handles missing retry header', () => {
  assert.equal(parseRetryAfter(null), null);
});

test('handles empty retry header', () => {
  assert.equal(parseRetryAfter(''), null);
});

test('handles invalid retry header', () => {
  assert.equal(parseRetryAfter('invalid'), null);
});

test('rejects excessively large numeric delays', () => {
  assert.equal(
    parseRetryAfter('999999999999999999999999'),
    null,
  );
});

test('preserves sanitized error message compatibility', () => {
  const error = new LlmHttpError(429, null);

  assert.equal(
    error.message,
    'LLM 429: Provider request failed',
  );
});
