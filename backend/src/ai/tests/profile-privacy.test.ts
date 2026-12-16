import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildContextMessage } from '../prompt';
import type { UserContext } from '../context';

const context: UserContext = {
  safety: {
    ageGroup: 'adult',
    height: 175,
    weight: 72,
    targetWeight: 70,
  },
  personalization: {
    ageGroup: 'adult',
    goal: 'maintain',
    activityLevel: 'active',
    dietType: 'vegetarian',
    allergies: ['peanuts'],
    allergiesIncomplete: false,
    dislikedFoods: ['mushrooms'],
    onboardingDone: true,
  },
};

test('serializes only personalization context', () => {
  const result = JSON.parse(
    buildContextMessage(context.personalization),
  );

  assert.deepEqual(result, {
    type: 'user_profile_context',
    profile: context.personalization,
  });
});

test('excludes unexpected private fields', () => {
  const input = {
    ...context.personalization,
    ...context.safety,
    id: 'test-user',
    email: 'test@example.com',
    name: 'Test User',
    birthYear: 1990,
  };

  const result = JSON.parse(
    buildContextMessage(input),
  );

  assert.deepEqual(
    result.profile,
    context.personalization,
  );
});

test('handles absent profile context', () => {
  assert.equal(buildContextMessage(null), '');
});

test('preserves incomplete allergy indicator', () => {
  const result = JSON.parse(
    buildContextMessage({
      ...context.personalization,
      allergiesIncomplete: true,
    }),
  );

  assert.equal(
    result.profile.allergiesIncomplete,
    true,
  );
});
