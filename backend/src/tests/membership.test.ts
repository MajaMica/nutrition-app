import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMembershipTierList,
  parseMembershipUpdate,
  resolveEffectiveTier,
} from '../lib/membership';

const isoDate = '2027-01-31T00:00:00.000Z';

test('rejects non-object request bodies', () => {
  for (const body of [null, 'premium', 42, ['premium'], undefined]) {
    const result = parseMembershipUpdate(body);
    assert.equal(result.ok, false);
  }
});

test('rejects unknown tiers', () => {
  for (const tier of ['gold', 'PREMIUM', '', 7, null, undefined]) {
    const result = parseMembershipUpdate({ tier });
    assert.equal(result.ok, false);
  }
});

test('defaults grant source to manual for paid tiers', () => {
  const result = parseMembershipUpdate({ tier: 'premium' });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.tierSource, 'manual');
    assert.equal(result.value.tierExpiresAt, null);
    assert.equal(result.value.reason, null);
  }
});

test('defaults source to free when revoking', () => {
  const result = parseMembershipUpdate({ tier: 'free' });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.tierSource, 'free');
  }
});

test('accepts every valid tier and source pair', () => {
  for (const tier of ['premium', 'diamond']) {
    for (const tierSource of ['manual', 'beta', 'stripe']) {
      const result = parseMembershipUpdate({ tier, tierSource });
      assert.equal(result.ok, true);
    }
  }
});

test('rejects free tier with a grant source', () => {
  const result = parseMembershipUpdate({ tier: 'free', tierSource: 'manual' });
  assert.equal(result.ok, false);
});

test('rejects paid tier with the free source', () => {
  const result = parseMembershipUpdate({ tier: 'diamond', tierSource: 'free' });
  assert.equal(result.ok, false);
});

test('accepts a valid expiration date', () => {
  const result = parseMembershipUpdate({
    tier: 'premium',
    tierExpiresAt: isoDate,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.tierExpiresAt?.toISOString(), isoDate);
  }
});

test('rejects invalid expiration values', () => {
  for (const tierExpiresAt of ['nije-datum', '', 123, true, {}]) {
    const result = parseMembershipUpdate({
      tier: 'premium',
      tierExpiresAt,
    });
    assert.equal(result.ok, false);
  }
});

test('rejects expiration on the free tier', () => {
  const result = parseMembershipUpdate({
    tier: 'free',
    tierExpiresAt: isoDate,
  });
  assert.equal(result.ok, false);
});

test('trims reasons and drops empty ones', () => {
  const trimmed = parseMembershipUpdate({
    tier: 'premium',
    reason: '  beta tester  ',
  });
  assert.equal(trimmed.ok, true);
  if (trimmed.ok) {
    assert.equal(trimmed.value.reason, 'beta tester');
  }

  const empty = parseMembershipUpdate({ tier: 'premium', reason: '   ' });
  assert.equal(empty.ok, true);
  if (empty.ok) {
    assert.equal(empty.value.reason, null);
  }
});

test('rejects invalid reasons', () => {
  assert.equal(
    parseMembershipUpdate({ tier: 'premium', reason: 42 }).ok,
    false,
  );
  assert.equal(
    parseMembershipUpdate({ tier: 'premium', reason: 'a'.repeat(501) }).ok,
    false,
  );
});

const now = new Date('2026-06-01T12:00:00.000Z');

test('resolves the free tier as free regardless of expiration', () => {
  assert.equal(resolveEffectiveTier('free', null, now), 'free');
  assert.equal(
    resolveEffectiveTier('free', new Date('2027-01-01T00:00:00.000Z'), now),
    'free',
  );
});

test('keeps paid tiers without an expiration', () => {
  assert.equal(resolveEffectiveTier('premium', null, now), 'premium');
  assert.equal(resolveEffectiveTier('diamond', null, now), 'diamond');
});

test('keeps paid tiers one millisecond before expiration', () => {
  assert.equal(
    resolveEffectiveTier('premium', new Date('2026-06-01T12:00:00.001Z'), now),
    'premium',
  );
});

test('drops expired paid tiers to free', () => {
  assert.equal(
    resolveEffectiveTier('premium', new Date('2026-06-01T11:59:59.999Z'), now),
    'free',
  );
});

test('expires a paid tier exactly at the expiration instant', () => {
  assert.equal(resolveEffectiveTier('diamond', new Date(now), now), 'free');
});

test('treats unknown stored tiers as free', () => {
  assert.equal(resolveEffectiveTier('gold', null, now), 'free');
});
test('parses tier lists in canonical order', () => {
  assert.deepEqual(parseMembershipTierList(['diamond', 'premium', 'diamond']), [
    'premium',
    'diamond',
  ]);
});

test('accepts an empty tier list', () => {
  assert.deepEqual(parseMembershipTierList([]), []);
});

test('rejects invalid tier lists', () => {
  for (const value of [null, 'premium', ['gold'], [null], ['premium', 7]]) {
    assert.equal(parseMembershipTierList(value), null);
  }
});
