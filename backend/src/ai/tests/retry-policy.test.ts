import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LlmHttpError } from '../../lib/llm-error';
import { resolveRetryDelay } from '../retry-policy';

const scenarios = [
  {
    name: 'uses default delay when retry header is missing',
    error: new LlmHttpError(429, null),
    attempt: 1,
    emitted: false,
    expected: 2000,
  },
  {
    name: 'respects provider retry delay',
    error: new LlmHttpError(429, 3000),
    attempt: 1,
    emitted: false,
    expected: 3000,
  },
  {
    name: 'allows zero delay',
    error: new LlmHttpError(429, 0),
    attempt: 1,
    emitted: false,
    expected: 0,
  },
  {
    name: 'allows maximum delay',
    error: new LlmHttpError(429, 5000),
    attempt: 1,
    emitted: false,
    expected: 5000,
  },
  {
    name: 'rejects excessive delay',
    error: new LlmHttpError(429, 5001),
    attempt: 1,
    emitted: false,
    expected: null,
  },
  {
    name: 'rejects negative delay',
    error: new LlmHttpError(429, -1),
    attempt: 1,
    emitted: false,
    expected: null,
  },
  {
    name: 'rejects invalid delay',
    error: new LlmHttpError(429, NaN),
    attempt: 1,
    emitted: false,
    expected: null,
  },
  {
    name: 'rejects exhausted attempts',
    error: new LlmHttpError(429, 0),
    attempt: 2,
    emitted: false,
    expected: null,
  },
  {
    name: 'rejects invalid attempt number',
    error: new LlmHttpError(429, 0),
    attempt: 0,
    emitted: false,
    expected: null,
  },
  {
    name: 'rejects retry after content emission',
    error: new LlmHttpError(429, 0),
    attempt: 1,
    emitted: true,
    expected: null,
  },
  {
    name: 'does not retry unauthorized requests',
    error: new LlmHttpError(401, null),
    attempt: 1,
    emitted: false,
    expected: null,
  },
  {
    name: 'does not retry server errors',
    error: new LlmHttpError(500, null),
    attempt: 1,
    emitted: false,
    expected: null,
  },
  {
    name: 'does not retry unknown errors',
    error: new Error('Unknown error'),
    attempt: 1,
    emitted: false,
    expected: null,
  },
];

for (const scenario of scenarios) {
  test(scenario.name, () => {
    assert.equal(
      resolveRetryDelay(
        scenario.error,
        scenario.attempt,
        scenario.emitted,
      ),
      scenario.expected,
    );
  });
}

test('retries service unavailable before content emission', () => {
  assert.equal(
    resolveRetryDelay(new LlmHttpError(503, 0), 1, false),
    0,
  );

  assert.equal(
    resolveRetryDelay(new LlmHttpError(503, null), 1, false),
    2000,
  );
});

test('does not retry service unavailable after content emission', () => {
  assert.equal(
    resolveRetryDelay(new LlmHttpError(503, 0), 1, true),
    null,
  );
});

test('respects retry limits for service unavailable', () => {
  assert.equal(
    resolveRetryDelay(new LlmHttpError(503, 0), 2, false),
    null,
  );

  assert.equal(
    resolveRetryDelay(new LlmHttpError(503, 60000), 1, false),
    null,
  );
});
