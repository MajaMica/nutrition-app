import { normalizeText } from './normalize';
import { resolveFoodId } from './food-vocabulary';
import type { FoodId } from './food-vocabulary';

export type ContextTransition =
  | { readonly kind: 'retain' }
  | { readonly kind: 'reset_meal' }
  | {
      readonly kind: 'restore_ingredient';
      readonly food: FoodId;
    };

const resetPatterns = [
  /^(?:hajde da napravimo|hajde da spremimo|zelim|daj mi) (?:drugi|novi) obrok$/,
  /^(?:predjimo na|hajde da predjemo na) (?:drugi|novi) recept$/,
  /^(?:zaboravi prethodni recept|krenimo sa novim receptom)$/,
  /^(?:let's make|lets make|let us make|i want) (?:a new|a different) meal$/,
  /^(?:let's start a new recipe|lets start a new recipe|forget the previous recipe)$/,
];

const restorationPatterns = [
  /^(?:ipak moze|ipak dodaj|moze ipak)\s+(.+)$/,
  /^(?:actually we can use|actually add|we can include)\s+(.+)$/,
  /^(.+?)\s+is fine after all$/,
];

export function resolveContextTransition(
  message: string,
): ContextTransition {
  const text = normalizeText(message)
    .replace(/[.!]+$/, '')
    .trim();

  if (resetPatterns.some((pattern) => pattern.test(text))) {
    return { kind: 'reset_meal' };
  }

  for (const pattern of restorationPatterns) {
    const match = text.match(pattern);

    if (!match) {
      continue;
    }

    const food = resolveFoodId(match[1]);

    if (food) {
      return {
        kind: 'restore_ingredient',
        food,
      };
    }
  }

  return { kind: 'retain' };
}
