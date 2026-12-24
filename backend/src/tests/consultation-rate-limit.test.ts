import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  acquireConsultationRequestSlot,
  CONSULTATION_REQUEST_LIMIT,
  CONSULTATION_REQUEST_WINDOW_MS,
} from '../lib/consultation-rate-limit';

test('allows requests up to the limit inside the window', () => {
  const userId = 'consultation-limit-user';
  const now = 1_000_000;

  for (let attempt = 0; attempt < CONSULTATION_REQUEST_LIMIT; attempt += 1) {
    assert.equal(acquireConsultationRequestSlot(userId, now), true);
  }

  assert.equal(acquireConsultationRequestSlot(userId, now), false);
});

test('resets the window after it expires', () => {
  const userId = 'consultation-reset-user';
  const now = 2_000_000;

  for (let attempt = 0; attempt < CONSULTATION_REQUEST_LIMIT; attempt += 1) {
    acquireConsultationRequestSlot(userId, now);
  }

  assert.equal(
    acquireConsultationRequestSlot(
      userId,
      now + CONSULTATION_REQUEST_WINDOW_MS
    ),
    true
  );
});

test('tracks users independently', () => {
  const now = 3_000_000;

  for (let attempt = 0; attempt < CONSULTATION_REQUEST_LIMIT; attempt += 1) {
    acquireConsultationRequestSlot('consultation-user-a', now);
  }

  assert.equal(
    acquireConsultationRequestSlot('consultation-user-a', now),
    false
  );
  assert.equal(
    acquireConsultationRequestSlot('consultation-user-b', now),
    true
  );
});
