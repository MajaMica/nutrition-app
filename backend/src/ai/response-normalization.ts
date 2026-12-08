import { normalizeText } from './normalize';

export function normalizeResponse(response: string): string {
  const cleaned = response
    .replace(/\r\n?/g, '\n')
    .replace(/^[ \t]*(?:[-+*•]|\d+[.)])[ \t]+/gm, '')
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\n+/g, '; ');

  return normalizeText(cleaned)
    .replace(
      /(^|[.!?;]\s*)(?:moj savet|moja preporuka|my advice|my recommendation):\s*/g,
      '$1',
    )
    .replace(
      /(^|[.!?;]\s*)(?:ako zelis brze rezultate|za brze rezultate|for faster results|if you want faster results),\s*/g,
      '$1',
    );
}
