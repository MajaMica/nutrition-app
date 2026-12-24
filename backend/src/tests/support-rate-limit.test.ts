import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SUPPORT_MESSAGE_LIMIT,
  SUPPORT_MESSAGE_WINDOW_MS,
  acquireSupportMessageSlot,
} from '../lib/support-rate-limit';

test('allows messages up to the limit inside the window', () => {
  const userId = 'limit-user';
  const now = 1_000_000;

  for (let attempt = 0; attempt < SUPPORT_MESSAGE_LIMIT; attempt += 1) {
    assert.equal(acquireSupportMessageSlot(userId, now), true);
  }

  assert.equal(acquireSupportMessageSlot(userId, now), false);
});

test('resets the window after it expires', () => {
  const userId = 'reset-user';
  const now = 2_000_000;

  for (let attempt = 0; attempt < SUPPORT_MESSAGE_LIMIT; attempt += 1) {
    acquireSupportMessageSlot(userId, now);
  }

  assert.equal(
    acquireSupportMessageSlot(userId, now + SUPPORT_MESSAGE_WINDOW_MS),
    true
  );
});

test('tracks users independently', () => {
  const now = 3_000_000;

  for (let attempt = 0; attempt < SUPPORT_MESSAGE_LIMIT; attempt += 1) {
    acquireSupportMessageSlot('user-a', now);
  }

  assert.equal(acquireSupportMessageSlot('user-a', now), false);
  assert.equal(acquireSupportMessageSlot('user-b', now), true);
});
