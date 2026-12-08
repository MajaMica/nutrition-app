import { setTimeout } from 'node:timers/promises';
import type {
  GenerationOptions,
  ResponseProvider,
} from './execution';
import { resolveRetryDelay } from './retry-policy';

export async function* streamWithRetry(
  provider: ResponseProvider,
  options: GenerationOptions,
): AsyncGenerator<string> {
  let attempt = 1;
  let hasEmittedContent = false;

  while (true) {
    options.signal?.throwIfAborted();

    try {
      for await (const chunk of provider(options)) {
        options.signal?.throwIfAborted();

        if (chunk.length > 0) {
          hasEmittedContent = true;
          yield chunk;
        }
      }

      options.signal?.throwIfAborted();
      return;
    } catch (error) {
      options.signal?.throwIfAborted();

      const delay = resolveRetryDelay(
        error,
        attempt,
        hasEmittedContent,
      );

      if (delay === null) {
        throw error;
      }

      await setTimeout(delay, undefined, {
        signal: options.signal,
      });

      attempt++;
    }
  }
}
