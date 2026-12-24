import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSupportAccessWhere,
  SUPPORT_MESSAGES_FEATURE,
  userHasSupportAccess,
} from '../lib/support-access';
import { MEMBERSHIP_TIERS } from '../lib/membership';

const now = new Date('2026-06-01T12:00:00.000Z');
const future = new Date('2026-06-02T12:00:00.000Z');
const past = new Date('2026-05-01T12:00:00.000Z');

test('support access is granted by a per-user grant', () => {
  assert.equal(
    userHasSupportAccess(
      {
        tier: 'free',
        tierExpiresAt: null,
        featureGrants: [{ feature: SUPPORT_MESSAGES_FEATURE }],
      },
      new Set(),
      now
    ),
    true
  );
});

test('support access follows the allowed paid tier', () => {
  assert.equal(
    userHasSupportAccess(
      { tier: 'diamond', tierExpiresAt: null, featureGrants: [] },
      new Set(['diamond']),
      now
    ),
    true
  );
  assert.equal(
    userHasSupportAccess(
      { tier: 'premium', tierExpiresAt: future, featureGrants: [] },
      new Set(['diamond']),
      now
    ),
    false
  );
});

test('expired paid tiers lose tier-based support access', () => {
  assert.equal(
    userHasSupportAccess(
      { tier: 'premium', tierExpiresAt: past, featureGrants: [] },
      new Set(['premium']),
      now
    ),
    false
  );
});

test('allowed free tier covers expired paid and unknown tiers', () => {
  for (const tier of ['free', 'premium', 'gold']) {
    assert.equal(
      userHasSupportAccess(
        {
          tier,
          tierExpiresAt: tier === 'free' ? null : past,
          featureGrants: [],
        },
        new Set(['free']),
        now
      ),
      true
    );
  }

  assert.equal(
    userHasSupportAccess(
      { tier: 'premium', tierExpiresAt: future, featureGrants: [] },
      new Set(['free']),
      now
    ),
    false
  );
});

test('builds access conditions for allowed paid tiers', () => {
  assert.deepEqual(buildSupportAccessWhere(new Set(['premium']), now), {
    OR: [
      {
        tier: 'premium',
        OR: [{ tierExpiresAt: null }, { tierExpiresAt: { gt: now } }],
      },
      { featureGrants: { some: { feature: 'support_messages' } } },
    ],
  });
});

test('builds the free tier condition around active paid tiers', () => {
  const paidTiers = MEMBERSHIP_TIERS.filter((tier) => tier !== 'free');

  assert.deepEqual(buildSupportAccessWhere(new Set(['free']), now), {
    OR: [
      {
        NOT: {
          OR: paidTiers.map((tier) => ({
            tier,
            OR: [{ tierExpiresAt: null }, { tierExpiresAt: { gt: now } }],
          })),
        },
      },
      { featureGrants: { some: { feature: 'support_messages' } } },
    ],
  });
});
