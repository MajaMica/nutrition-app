import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LlmHttpError } from '../../lib/llm-error';
import { streamWithRetry } from '../provider-resilience';
import type {
  GenerationOptions,
  ResponseProvider,
} from '../execution';

const options: GenerationOptions = {
  messages: [
    { role: 'user', content: 'Test request' },
  ],
  temperature: 0.4,
  maxTokens: 1024,
};

async function collect(
  stream: AsyncIterable<string>,
): Promise<string> {
  let result = '';

  for await (const chunk of stream) {
    result += chunk;
  }

  return result;
}

test('successful response requires one provider call', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    yield 'First ';
    yield 'second';
  };

  const result = await collect(
    streamWithRetry(provider, options),
  );

  assert.equal(result, 'First second');
  assert.equal(calls, 1);
});

test('retries rate-limited request before content emission', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;

    if (calls === 1) {
      throw new LlmHttpError(429, 0);
    }

    yield 'Recovered response';
  };

  const result = await collect(
    streamWithRetry(provider, options),
  );

  assert.equal(result, 'Recovered response');
  assert.equal(calls, 2);
});

test('stops after exhausting retry attempts', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    throw new LlmHttpError(429, 0);
  };

  await assert.rejects(
    collect(streamWithRetry(provider, options)),
    LlmHttpError,
  );

  assert.equal(calls, 2);
});

test('does not retry after partial response', async () => {
  let calls = 0;
  const chunks: string[] = [];

  const provider: ResponseProvider = async function* () {
    calls++;
    yield 'Partial response';
    throw new LlmHttpError(429, 0);
  };

  await assert.rejects(async () => {
    for await (const chunk of streamWithRetry(provider, options)) {
      chunks.push(chunk);
    }
  }, LlmHttpError);

  assert.equal(calls, 1);
  assert.deepEqual(chunks, ['Partial response']);
});

test('empty chunks do not prevent retry', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;

    if (calls === 1) {
      yield '';
      throw new LlmHttpError(429, 0);
    }

    yield 'Recovered response';
  };

  const result = await collect(
    streamWithRetry(provider, options),
  );

  assert.equal(result, 'Recovered response');
  assert.equal(calls, 2);
});

test('does not retry when provider delay exceeds limit', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    throw new LlmHttpError(429, 60000);
  };

  await assert.rejects(
    collect(streamWithRetry(provider, options)),
    LlmHttpError,
  );

  assert.equal(calls, 1);
});

test('does not retry authentication errors', async () => {
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    throw new LlmHttpError(401, null);
  };

  await assert.rejects(
    collect(streamWithRetry(provider, options)),
    LlmHttpError,
  );

  assert.equal(calls, 1);
});

test('does not retry unknown provider errors', async () => {
  let calls = 0;
  const error = new Error('Provider failure');

  const provider: ResponseProvider = async function* () {
    calls++;
    throw error;
  };

  await assert.rejects(
    collect(streamWithRetry(provider, options)),
    (received: unknown) => received === error,
  );

  assert.equal(calls, 1);
});

test('preserves generation options across retry attempts', async () => {
  const received: GenerationOptions[] = [];

  const provider: ResponseProvider = async function* (input) {
    received.push(input);

    if (received.length === 1) {
      throw new LlmHttpError(429, 0);
    }

    yield 'Response';
  };

  await collect(streamWithRetry(provider, options));

  assert.equal(received.length, 2);
  assert.deepEqual(received[0], options);
  assert.deepEqual(received[1], options);
});

test('aborted request never calls provider', async () => {
  const controller = new AbortController();
  controller.abort();

  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    yield 'Unexpected response';
  };

  await assert.rejects(
    collect(streamWithRetry(provider, {
      ...options,
      signal: controller.signal,
    })),
    { name: 'AbortError' },
  );

  assert.equal(calls, 0);
});

test('aborting retry delay prevents another provider call', async () => {
  const controller = new AbortController();
  let calls = 0;

  const provider: ResponseProvider = async function* () {
    calls++;
    queueMicrotask(() => controller.abort());
    throw new LlmHttpError(429, 5000);
  };

  await assert.rejects(
    collect(streamWithRetry(provider, {
      ...options,
      signal: controller.signal,
    })),
    { name: 'AbortError' },
  );

  assert.equal(calls, 1);
});

test('aborting active stream prevents further content emission', async () => {
  const controller = new AbortController();
  const chunks: string[] = [];

  const provider: ResponseProvider = async function* () {
    yield 'First';
    controller.abort();
    yield 'Second';
  };

  await assert.rejects(async () => {
    for await (const chunk of streamWithRetry(provider, {
      ...options,
      signal: controller.signal,
    })) {
      chunks.push(chunk);
    }
  }, { name: 'AbortError' });

  assert.deepEqual(chunks, ['First']);
});

test('closes provider stream when consumer stops reading', async () => {
  let closed = false;

  const provider: ResponseProvider = async function* () {
    try {
      yield 'First';
      yield 'Second';
    } finally {
      closed = true;
    }
  };

  for await (const chunk of streamWithRetry(provider, options)) {
    assert.equal(chunk, 'First');
    break;
  }

  assert.equal(closed, true);
});
