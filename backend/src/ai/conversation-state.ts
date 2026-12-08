import type { FoodId } from './food-vocabulary';
import { extractFoodPreferences } from './preference-extraction';
import { extractIngredientExclusions } from './exclusion-extraction';
import { resolveContextTransition } from './context-lifecycle';

export interface FoodPreferences {
  readonly likedFoods: readonly FoodId[];
  readonly dislikedFoods: readonly FoodId[];
}

export interface MealContext {
  readonly excludedIngredients: readonly FoodId[];
}

export interface ConversationState {
  readonly preferences: FoodPreferences;
  readonly meal: MealContext;
}

export function createConversationState(): ConversationState {
  return {
    preferences: {
      likedFoods: [],
      dislikedFoods: [],
    },
    meal: {
      excludedIngredients: [],
    },
  };
}

export function resetMealContext(
  state: ConversationState,
): ConversationState {
  return {
    preferences: {
      likedFoods: [...state.preferences.likedFoods],
      dislikedFoods: [...state.preferences.dislikedFoods],
    },
    meal: {
      excludedIngredients: [],
    },
  };
}

export function updateConversationState(
  state: ConversationState,
  message: string,
): ConversationState {
  const likedFoods = new Set(state.preferences.likedFoods);
  const dislikedFoods = new Set(state.preferences.dislikedFoods);
  const excludedIngredients = new Set(
    state.meal.excludedIngredients,
  );

  const transition = resolveContextTransition(message);

  if (transition.kind === 'reset_meal') {
    excludedIngredients.clear();
  }

  if (transition.kind === 'restore_ingredient') {
    excludedIngredients.delete(transition.food);
  }

  for (const entry of extractFoodPreferences(message)) {
    if (entry.preference === 'like') {
      dislikedFoods.delete(entry.food);
      likedFoods.add(entry.food);
    } else {
      likedFoods.delete(entry.food);
      dislikedFoods.add(entry.food);
    }
  }

  for (const food of extractIngredientExclusions(message)) {
    excludedIngredients.add(food);
  }

  return {
    preferences: {
      likedFoods: [...likedFoods],
      dislikedFoods: [...dislikedFoods],
    },
    meal: {
      excludedIngredients: [...excludedIngredients],
    },
  };
}
