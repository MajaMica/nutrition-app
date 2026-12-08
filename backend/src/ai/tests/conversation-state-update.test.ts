import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createConversationState,
  updateConversationState,
  resetMealContext,
} from '../conversation-state';

test('stores explicit food preference', () => {
  const state = updateConversationState(
    createConversationState(),
    'Volim čokoladu.',
  );

  assert.deepEqual(
    state.preferences.likedFoods,
    ['chocolate'],
  );
});

test('stores explicit food dislike', () => {
  const state = updateConversationState(
    createConversationState(),
    'Ne volim brokoli.',
  );

  assert.deepEqual(
    state.preferences.dislikedFoods,
    ['broccoli'],
  );
});

test('latest dislike overrides previous like', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim piletinu.',
  );

  const updated = updateConversationState(
    initial,
    'Ne volim piletinu.',
  );

  assert.deepEqual(updated.preferences.likedFoods, []);
  assert.deepEqual(
    updated.preferences.dislikedFoods,
    ['chicken'],
  );
});

test('latest like overrides previous dislike', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Ne volim piletinu.',
  );

  const updated = updateConversationState(
    initial,
    'Volim piletinu.',
  );

  assert.deepEqual(updated.preferences.dislikedFoods, []);
  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chicken'],
  );
});

test('temporary exclusion preserves positive preference', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim piletinu.',
  );

  const updated = updateConversationState(
    initial,
    'Dosadila mi je piletina.',
  );

  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chicken'],
  );

  assert.deepEqual(
    updated.meal.excludedIngredients,
    ['chicken'],
  );

  assert.deepEqual(
    updated.preferences.dislikedFoods,
    [],
  );
});

test('accumulates temporary ingredient exclusions', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Dosadila mi je piletina.',
  );

  const updated = updateConversationState(
    initial,
    'Može li bez brašna?',
  );

  assert.deepEqual(
    updated.meal.excludedIngredients,
    ['chicken', 'flour'],
  );
});

test('deduplicates positive preferences', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim čokoladu.',
  );

  const updated = updateConversationState(
    initial,
    'I love chocolate.',
  );

  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chocolate'],
  );
});

test('deduplicates negative preferences', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Ne volim brokoli.',
  );

  const updated = updateConversationState(
    initial,
    'I dislike broccoli.',
  );

  assert.deepEqual(
    updated.preferences.dislikedFoods,
    ['broccoli'],
  );
});

test('deduplicates ingredient exclusions', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Bez brašna.',
  );

  const updated = updateConversationState(
    initial,
    'Without flour.',
  );

  assert.deepEqual(
    updated.meal.excludedIngredients,
    ['flour'],
  );
});

test('preserves unrelated food preferences', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim čokoladu.',
  );

  const updated = updateConversationState(
    initial,
    'Ne volim brokoli.',
  );

  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chocolate'],
  );

  assert.deepEqual(
    updated.preferences.dislikedFoods,
    ['broccoli'],
  );
});

test('resolves preference conflicts across languages', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim piletinu.',
  );

  const updated = updateConversationState(
    initial,
    "I don't like chicken.",
  );

  assert.deepEqual(updated.preferences.likedFoods, []);
  assert.deepEqual(
    updated.preferences.dislikedFoods,
    ['chicken'],
  );
});

test('ordinary questions preserve existing state', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim čokoladu.',
  );

  const updated = updateConversationState(
    initial,
    'Da li kreatin stvarno pomaže?',
  );

  assert.deepEqual(updated, initial);
});

test('does not mutate previous conversation state', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Volim piletinu.',
  );

  updateConversationState(
    initial,
    'Ne volim piletinu.',
  );

  assert.deepEqual(
    initial.preferences.likedFoods,
    ['chicken'],
  );

  assert.deepEqual(
    initial.preferences.dislikedFoods,
    [],
  );
});

test('independent sessions retain independent preferences', () => {
  const first = updateConversationState(
    createConversationState(),
    'Volim čokoladu.',
  );

  const second = createConversationState();

  assert.deepEqual(
    first.preferences.likedFoods,
    ['chocolate'],
  );

  assert.deepEqual(second.preferences.likedFoods, []);
});

test('meal reset preserves updated preferences', () => {
  let state = createConversationState();

  state = updateConversationState(state, 'Volim piletinu.');
  state = updateConversationState(state, 'Bez brašna.');
  state = updateConversationState(state, 'Dosadila mi je piletina.');

  const updated = resetMealContext(state);

  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chicken'],
  );

  assert.deepEqual(
    updated.meal.excludedIngredients,
    [],
  );
});

test('positive preference does not silently remove meal exclusion', () => {
  const initial = updateConversationState(
    createConversationState(),
    'Bez piletine.',
  );

  const updated = updateConversationState(
    initial,
    'Volim piletinu.',
  );

  assert.deepEqual(
    updated.preferences.likedFoods,
    ['chicken'],
  );

  assert.deepEqual(
    updated.meal.excludedIngredients,
    ['chicken'],
  );
});
