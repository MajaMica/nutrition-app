export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;

export function parseLimit(value: unknown): number {
  const parsed =
    typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;
  if (Number.isNaN(parsed) || parsed < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(parsed, MAX_PAGE_SIZE);
}

export function parseOffset(value: unknown): number {
  const parsed =
    typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return parsed;
}
