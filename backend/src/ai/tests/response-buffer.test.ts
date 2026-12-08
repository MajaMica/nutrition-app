import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  collectResponse,
  ResponseIntegrityError,
} from '../response-buffer';

async function* stream(
  ...chunks: string[]
): AsyncGenerator<string> {
  for (const chunk of chunks) {
    yield chunk;
  }
}

test('collects complete response', async () => {
  assert.equal(
    await collectResponse(stream('First ', 'second')),
    'First second',
  );
});

test('preserves internal whitespace', async () => {
  assert.equal(
    await collectResponse(stream('First\n\n', 'Second')),
    'First\n\nSecond',
  );
});

test('removes surrounding whitespace', async () => {
  assert.equal(
    await collectResponse(stream('  First ', 'second  ')),
    'First second',
  );
});

test('ignores empty chunks', async () => {
  assert.equal(
    await collectResponse(stream('', 'Response', '')),
    'Response',
  );
});

test('rejects empty stream', async () => {
  await assert.rejects(
    collectResponse(stream()),
    {
      name: 'ResponseIntegrityError',
      reason: 'empty_response',
    },
  );
});

test('rejects whitespace-only response', async () => {
  await assert.rejects(
    collectResponse(stream(' ', '\n', '\t')),
    {
      name: 'ResponseIntegrityError',
      reason: 'empty_response',
    },
  );
});

test('accepts maximum response length', async () => {
  const response = 'a'.repeat(24000);

  assert.equal(
    await collectResponse(stream(response)),
    response,
  );
});

test('rejects oversized response', async () => {
  await assert.rejects(
    collectResponse(stream('a'.repeat(24001))),
    {
      name: 'ResponseIntegrityError',
      reason: 'response_too_large',
    },
  );
});

test('enforces cumulative response limit', async () => {
  await assert.rejects(
    collectResponse(stream(
      'a'.repeat(12000),
      'b'.repeat(12001),
    )),
    ResponseIntegrityError,
  );
});

test('propagates interrupted stream error', async () => {
  const error = new Error('LLM_STREAM_INCOMPLETE');

  async function* interrupted() {
    yield 'Partial response';
    throw error;
  }

  await assert.rejects(
    collectResponse(interrupted()),
    (received: unknown) => received === error,
  );
});

test('rejects previously aborted request', async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    collectResponse(
      stream('Response'),
      controller.signal,
    ),
    { name: 'AbortError' },
  );
});

test('rejects abort during collection', async () => {
  const controller = new AbortController();

  async function* interrupted() {
    yield 'First';
    controller.abort();
    yield 'Second';
  }

  await assert.rejects(
    collectResponse(
      interrupted(),
      controller.signal,
    ),
    { name: 'AbortError' },
  );
});

test('closes stream when response exceeds limit', async () => {
  let closed = false;

  async function* oversized() {
    try {
      yield 'a'.repeat(24001);
      yield 'Unexpected chunk';
    } finally {
      closed = true;
    }
  }

  await assert.rejects(
    collectResponse(oversized()),
    ResponseIntegrityError,
  );

  assert.equal(closed, true);
});
