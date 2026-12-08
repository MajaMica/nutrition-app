const MAX_RESPONSE_LENGTH = 24000;

export type ResponseIntegrityReason =
  | 'empty_response'
  | 'response_too_large';

export class ResponseIntegrityError extends Error {
  constructor(readonly reason: ResponseIntegrityReason) {
    super(`AI_RESPONSE_INTEGRITY: ${reason}`);
    this.name = 'ResponseIntegrityError';
  }
}

export async function collectResponse(
  stream: AsyncIterable<string>,
  signal?: AbortSignal,
): Promise<string> {
  signal?.throwIfAborted();

  const chunks: string[] = [];
  let length = 0;

  for await (const chunk of stream) {
    signal?.throwIfAborted();

    length += chunk.length;

    if (length > MAX_RESPONSE_LENGTH) {
      throw new ResponseIntegrityError('response_too_large');
    }

    if (chunk.length > 0) {
      chunks.push(chunk);
    }
  }

  signal?.throwIfAborted();

  const response = chunks.join('').trim();

  if (response.length === 0) {
    throw new ResponseIntegrityError('empty_response');
  }

  return response;
}
