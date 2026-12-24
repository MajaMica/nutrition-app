import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  diffFeatureGrants,
  isFeatureKey,
  parseFeatureList,
  resolveFeatures,
} from '../lib/features';

const now = new Date('2026-06-01T12:00:00.000Z');

test('grants a feature from the active tier rule', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: null },
      [{ tier: 'premium', feature: 'support_messages' }],
      [],
      now
    ),
    ['support_messages']
  );
});

test('does not grant features configured for other tiers', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: null },
      [{ tier: 'diamond', feature: 'support_messages' }],
      [],
      now
    ),
    []
  );
});

test('drops tier features after expiration', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: new Date('2026-05-01T00:00:00.000Z') },
      [{ tier: 'premium', feature: 'support_messages' }],
      [],
      now
    ),
    []
  );
});

test('uses the free tier rules after expiration', () => {
  assert.deepEqual(
    resolveFeatures(
      {
        tier: 'premium',
        tierExpiresAt: new Date('2026-06-01T12:00:00.000Z'),
      },
      [{ tier: 'free', feature: 'support_messages' }],
      [],
      now
    ),
    ['support_messages']
  );
});

test('keeps an active tier feature before expiration', () => {
  assert.deepEqual(
    resolveFeatures(
      {
        tier: 'diamond',
        tierExpiresAt: new Date('2026-06-01T12:00:00.001Z'),
      },
      [{ tier: 'diamond', feature: 'support_messages' }],
      [],
      now
    ),
    ['support_messages']
  );
});

test('grants a per-user feature without a tier rule', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'free', tierExpiresAt: null },
      [],
      ['support_messages'],
      now
    ),
    ['support_messages']
  );
});

test('keeps a per-user feature after the tier expires', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: new Date('2026-05-01T00:00:00.000Z') },
      [],
      ['support_messages'],
      now
    ),
    ['support_messages']
  );
});

test('deduplicates tier and per-user grants', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: null },
      [{ tier: 'premium', feature: 'support_messages' }],
      ['support_messages'],
      now
    ),
    ['support_messages']
  );
});

test('ignores unknown feature names', () => {
  assert.deepEqual(
    resolveFeatures(
      { tier: 'premium', tierExpiresAt: null },
      [
        { tier: 'premium', feature: 'support_messages' },
        { tier: 'premium', feature: 'unknown_feature' },
      ],
      ['another_unknown'],
      now
    ),
    ['support_messages']
  );
});

test('recognizes only known feature keys', () => {
  assert.equal(isFeatureKey('support_messages'), true);
  assert.equal(isFeatureKey('unknown_feature'), false);
  assert.equal(isFeatureKey(null), false);
  assert.equal(isFeatureKey(42), false);
});
test('parses a valid feature list', () => {
  const result = parseFeatureList({ features: ['support_messages'] });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, ['support_messages']);
  }
});

test('accepts an empty feature list', () => {
  const result = parseFeatureList({ features: [] });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, []);
  }
});

test('deduplicates repeated features', () => {
  const result = parseFeatureList({
    features: ['support_messages', 'support_messages'],
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, ['support_messages']);
  }
});

test('rejects malformed feature list bodies', () => {
  for (const body of [
    null,
    [],
    'support_messages',
    {},
    { features: 'support_messages' },
    { features: [null] },
  ]) {
    assert.equal(parseFeatureList(body).ok, false);
  }
});

test('rejects unknown features in a feature list', () => {
  const result = parseFeatureList({
    features: ['support_messages', 'unknown_feature'],
  });
  assert.equal(result.ok, false);
});

test('computes feature grant differences', () => {
  assert.deepEqual(diffFeatureGrants([], ['support_messages']), {
    toAdd: ['support_messages'],
    toRemove: [],
  });
  assert.deepEqual(diffFeatureGrants(['support_messages'], []), {
    toAdd: [],
    toRemove: ['support_messages'],
  });
  assert.deepEqual(diffFeatureGrants(['support_messages'], ['support_messages']), {
    toAdd: [],
    toRemove: [],
  });
});

test('ignores unknown features when diffing grants', () => {
  assert.deepEqual(
    diffFeatureGrants(['support_messages', 'unknown_feature'], ['support_messages']),
    { toAdd: [], toRemove: [] }
  );
});
