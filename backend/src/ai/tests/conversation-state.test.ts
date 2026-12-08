import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createConversationState,
  resetMealContext,
} from '../conversation-state';
import type {
  ConversationState,
} from '../conversation-state';

test('creates empty conversation state', () => {
  assert.deepEqual(createConversationState(), {
    preferences: {
      likedFoods: [],
      dislikedFoods: [],
    },
    meal: {
      excludedIngredients: [],
    },
  });
});

test('creates independent conversation sessions', () => {
  const first = createConversationState();
  const second = createConversationState();

  assert.notEqual(first, second);
  assert.notEqual(first.preferences, second.preferences);
  assert.notEqual(first.meal, second.meal);

  assert.notEqual(
    first.preferences.likedFoods,
    second.preferences.likedFoods,
  );

  assert.notEqual(
    first.preferences.dislikedFoods,
    second.preferences.dislikedFoods,
  );

  assert.notEqual(
    first.meal.excludedIngredients,
    second.meal.excludedIngredients,
  );
});

test('resets temporary ingredient exclusions', () => {
  const state: ConversationState = {
    preferences: {
      likedFoods: [],
      dislikedFoods: [],
    },
    meal: {
      excludedIngredients: ['chicken', 'flour'],
    },
  };

  const updated = resetMealContext(state);

  assert.deepEqual(
    updated.meal.excludedIngredients,
    [],
  );
});

test('preserves preferences when meal context resets', () => {
  const state: ConversationState = {
    preferences: {
      likedFoods: ['chocolate'],
      dislikedFoods: ['broccoli'],
    },
    meal: {
      excludedIngredients: ['chicken'],
    },
  };

  const updated = resetMealContext(state);

  assert.deepEqual(
    updated.preferences,
    state.preferences,
  );
});

test('reset does not mutate previous state', () => {
  const state: ConversationState = {
    preferences: {
      likedFoods: ['chocolate'],
      dislikedFoods: ['broccoli'],
    },
    meal: {
      excludedIngredients: ['chicken'],
    },
  };

  resetMealContext(state);

  assert.deepEqual(
    state.meal.excludedIngredients,
    ['chicken'],
  );

  assert.deepEqual(
    state.preferences.likedFoods,
    ['chocolate'],
  );
});

test('reset does not share preference arrays', () => {
  const state = createConversationState();
  const updated = resetMealContext(state);

  assert.notEqual(
    updated.preferences.likedFoods,
    state.preferences.likedFoods,
  );

  assert.notEqual(
    updated.preferences.dislikedFoods,
    state.preferences.dislikedFoods,
  );
});

test('new session clears all conversation context', () => {
  const previous: ConversationState = {
    preferences: {
      likedFoods: ['chocolate'],
      dislikedFoods: ['broccoli'],
    },
    meal: {
      excludedIngredients: ['chicken', 'flour'],
    },
  };

  const next = createConversationState();

  assert.notDeepEqual(previous, next);
  assert.deepEqual(next.preferences.likedFoods, []);
  assert.deepEqual(next.preferences.dislikedFoods, []);
  assert.deepEqual(next.meal.excludedIngredients, []);
});
