import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveContextTransition } from '../context-lifecycle';
import {
  createConversationState,
  updateConversationState,
} from '../conversation-state';

const resetMessages = [
  'Hajde da napravimo drugi obrok.',
  'Želim novi obrok.',
  'Daj mi drugi obrok.',
  'Pređimo na novi recept.',
  'Zaboravi prethodni recept.',
  "Let's make a different meal.",
  'I want a new meal.',
  "Let's start a new recipe.",
  'Forget the previous recipe.',
];

for (const message of resetMessages) {
  test(`recognizes meal reset: ${message}`, () => {
    assert.deepEqual(
      resolveContextTransition(message),
      { kind: 'reset_meal' },
    );
  });
}

const restorationCases = [
  ['Ipak može piletina.', 'chicken'],
  ['Ipak dodaj brašno.', 'flour'],
  ['Može ipak mleko.', 'milk'],
  ['Actually we can use chicken.', 'chicken'],
  ['Actually add flour.', 'flour'],
  ['We can include milk.', 'milk'],
  ['Chicken is fine after all.', 'chicken'],
  ['Ипак може пилетина.', 'chicken'],
] as const;

for (const [message, food] of restorationCases) {
  test(`recognizes ingredient restoration: ${message}`, () => {
    assert.deepEqual(
      resolveContextTransition(message),
      {
        kind: 'restore_ingredient',
        food,
      },
    );
  });
}

const retainedMessages = [
  'A nešto zanimljivije?',
  'Može li bez brašna?',
  'Da li kreatin pomaže?',
  'Volim čokoladu.',
  'Ne volim piletinu.',
  'Moja sestra želi novi obrok.',
  'Ipak može nepoznata namirnica.',
  'I am allergic to milk.',
  'Can we make a new meal?',
  'Something else.',
  'I like chicken.',
  'What is creatine?',
];

for (const message of retainedMessages) {
  test(`retains context: ${message}`, () => {
    assert.deepEqual(
      resolveContextTransition(message),
      { kind: 'retain' },
    );
  });
}

function buildState() {
  let state = createConversationState();

  state = updateConversationState(state, 'Volim čokoladu.');
  state = updateConversationState(state, 'Ne volim brokoli.');
  state = updateConversationState(state, 'Bez piletine.');
  state = updateConversationState(state, 'Bez brašna.');

  return state;
}

test('new meal clears temporary exclusions', () => {
  const state = updateConversationState(
    buildState(),
    'Želim novi obrok.',
  );

  assert.deepEqual(state.meal.excludedIngredients, []);
});

test('new meal preserves explicit preferences', () => {
  const state = updateConversationState(
    buildState(),
    'Želim novi obrok.',
  );

  assert.deepEqual(
    state.preferences.likedFoods,
    ['chocolate'],
  );

  assert.deepEqual(
    state.preferences.dislikedFoods,
    ['broccoli'],
  );
});

test('restores only the requested ingredient', () => {
  const state = updateConversationState(
    buildState(),
    'Ipak može piletina.',
  );

  assert.deepEqual(
    state.meal.excludedIngredients,
    ['flour'],
  );
});

test('restoration preserves food preferences', () => {
  const initial = buildState();

  const updated = updateConversationState(
    initial,
    'Ipak može piletina.',
  );

  assert.deepEqual(
    updated.preferences,
    initial.preferences,
  );
});

test('unrelated topic preserves meal context', () => {
  const initial = buildState();

  const updated = updateConversationState(
    initial,
    'Da li kreatin pomaže?',
  );

  assert.deepEqual(updated, initial);
});

test('restoring absent ingredient does not change state', () => {
  const initial = buildState();

  const updated = updateConversationState(
    initial,
    'Ipak može mleko.',
  );

  assert.deepEqual(updated, initial);
});

test('meal reset does not mutate previous state', () => {
  const initial = buildState();

  updateConversationState(
    initial,
    'Želim novi obrok.',
  );

  assert.deepEqual(
    initial.meal.excludedIngredients,
    ['chicken', 'flour'],
  );
});

test('ingredient restoration does not mutate previous state', () => {
  const initial = buildState();

  updateConversationState(
    initial,
    'Ipak može piletina.',
  );

  assert.deepEqual(
    initial.meal.excludedIngredients,
    ['chicken', 'flour'],
  );
});

test('supports cross-language ingredient restoration', () => {
  const state = updateConversationState(
    buildState(),
    'Actually we can use chicken.',
  );

  assert.deepEqual(
    state.meal.excludedIngredients,
    ['flour'],
  );
});

test('restored ingredient can be excluded again', () => {
  let state = buildState();

  state = updateConversationState(
    state,
    'Ipak može piletina.',
  );

  state = updateConversationState(
    state,
    'Bez piletine.',
  );

  assert.deepEqual(
    state.meal.excludedIngredients,
    ['flour', 'chicken'],
  );
});
