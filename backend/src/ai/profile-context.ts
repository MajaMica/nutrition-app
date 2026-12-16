const GOALS = [
  'lose',
  'healthy',
  'maintain',
  'gain',
] as const;

const ACTIVITY_LEVELS = [
  'sedentary',
  'light',
  'active',
  'very_active',
] as const;

const DIET_TYPES = [
  'all',
  'vegetarian',
  'vegan',
  'gluten_free',
  'lactose_free',
  'no_sugar',
  'no_pork',
  'fasting',
] as const;

const ALLERGIES = [
  'gluten',
  'lactose',
  'eggs',
  'nuts',
  'peanuts',
  'fish',
  'shellfish',
  'soy',
  'sesame',
  'celery',
] as const;

const DISLIKED_FOODS = [
  'liver',
  'fish',
  'mushrooms',
  'eggplant',
  'onion',
  'garlic',
  'olives',
  'cheese',
  'seafood',
  'broccoli',
] as const;

interface ProfileContextInput {
  goal: unknown;
  activityLevel: unknown;
  dietType: unknown;
  allergies: unknown;
  dislikedFoods: unknown;
}

function isAllowed<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return typeof value === 'string' &&
    allowed.some((entry) => entry === value);
}

function selectValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | null {
  return isAllowed(value, allowed) ? value : null;
}

function selectValues<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return allowed.filter((entry) => value.includes(entry));
}

export function sanitizeProfileContext(
  input: ProfileContextInput,
) {
  const allergies = selectValues(
    input.allergies,
    ALLERGIES,
  );

  const allergiesIncomplete =
    !Array.isArray(input.allergies) ||
    input.allergies.some(
      (value) => !isAllowed(value, ALLERGIES),
    );

  return {
    goal: selectValue(input.goal, GOALS),
    activityLevel: selectValue(
      input.activityLevel,
      ACTIVITY_LEVELS,
    ),
    dietType: selectValue(
      input.dietType,
      DIET_TYPES,
    ),
    allergies,
    allergiesIncomplete,
    dislikedFoods: selectValues(
      input.dislikedFoods,
      DISLIKED_FOODS,
    ),
  };
}

export type ProfileContext = ReturnType<
  typeof sanitizeProfileContext
>;
