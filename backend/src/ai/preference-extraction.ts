import { normalizeText } from './normalize';
import { resolveFoodId } from './food-vocabulary';
import type { FoodId } from './food-vocabulary';

export interface FoodPreference {
  readonly food: FoodId;
  readonly preference: 'like' | 'dislike';
}

const preferencePatterns = [
  {
    preference: 'dislike',
    pattern: /^(?:ne volim|ne podnosim|i don't like|i dont like|i dislike|i hate)\s+(.+)$/,
  },
  {
    preference: 'like',
    pattern: /^(?:volim|obozavam|i like|i love|i really like)\s+(.+)$/,
  },
] as const;

export function extractFoodPreferences(
  message: string,
): FoodPreference[] {
  const text = normalizeText(message)
    .replace(/[.!]+$/, '')
    .trim();

  for (const entry of preferencePatterns) {
    const match = text.match(entry.pattern);

    if (!match) {
      continue;
    }

    const food = resolveFoodId(match[1]);

    if (!food) {
      return [];
    }

    return [
      {
        food,
        preference: entry.preference,
      },
    ];
  }

  return [];
}
