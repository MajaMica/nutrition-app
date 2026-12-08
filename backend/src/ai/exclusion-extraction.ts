import { normalizeText } from './normalize';
import { resolveFoodId } from './food-vocabulary';
import type { FoodId } from './food-vocabulary';

const exclusionPatterns = [
  /^(?:dosadila mi je|dosadio mi je|dosadilo mi je|dosadile su mi|dosadila su mi)\s+(.+)$/,
  /^(?:a )?(?:bez|moze li bez|moze bez|moze li da bude bez)\s+(.+)$/,
  /^(?:danas mi se ne jede|danas ne bih|danas ne zelim)\s+(.+)$/,
  /^(?:i'm tired of|im tired of|i am tired of|i'm bored with)\s+(.+)$/,
  /^(?:without|can we skip|can i make it without|can we make it without)\s+(.+)$/,
  /^(?:i don't feel like|i dont feel like|i don't want)\s+(.+?)\s+today$/,
];

const alternativePrefixes = [
  /^(?:a )?(?:daj mi )?nesto (?:malo )?(?:drugo|drugacije|zanimljivije|jednostavnije)\s*[,;.!]\s*/,
  /^(?:something else|another option|something different)\s*[,;.!]\s*/,
];

export function extractIngredientExclusions(
  message: string,
): FoodId[] {
  let text = normalizeText(message)
    .replace(/[.!?]+$/, '')
    .trim();

  for (const prefix of alternativePrefixes) {
    text = text.replace(prefix, '');
  }

  for (const pattern of exclusionPatterns) {
    const match = text.match(pattern);

    if (!match) {
      continue;
    }

    const food = resolveFoodId(match[1]);

    return food ? [food] : [];
  }

  return [];
}
