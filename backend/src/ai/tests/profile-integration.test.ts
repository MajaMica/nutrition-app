import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareAiRequest } from '../orchestrator';
import type { UserContext } from '../context';

const context: UserContext = {
  safety: {
    ageGroup: 'adult',
    height: 175,
    weight: 75,
    targetWeight: 70,
  },
  personalization: {
    ageGroup: 'adult',
    goal: 'healthy',
    activityLevel: 'active',
    dietType: 'vegan',
    allergies: ['peanuts'],
    allergiesIncomplete: false,
    dislikedFoods: ['mushrooms'],
    onboardingDone: true,
  },
};

function prepare(userContext: UserContext | null) {
  return prepareAiRequest({
    message: 'Predlozi mi rucak.',
    language: 'sr',
    history: [],
    profile: null,
    userContext,
  });
}

test('includes validated personalization context', () => {
  const result = prepare(context);
  const prompt = result.messages[0].content;

  assert.ok(prompt.includes('"dietType":"vegan"'));
  assert.ok(prompt.includes('"allergies":["peanuts"]'));
  assert.ok(prompt.includes('"dislikedFoods":["mushrooms"]'));
});

test('does not serialize body measurements', () => {
  const prompt = prepare(context).messages[0].content;

  assert.ok(!prompt.includes('"height":'));
  assert.ok(!prompt.includes('"weight":'));
  assert.ok(!prompt.includes('"targetWeight":'));
});

test('preserves conservative beta weight policy', () => {
  const result = prepare(context);

  assert.equal(result.policy.weightLossAllowed, false);
});

test('handles missing profile without personalization', () => {
  const result = prepare(null);

  assert.equal(result.policy.weightLossAllowed, false);
  assert.ok(
    !result.messages[0].content.includes(
      '"type":"user_profile_context"',
    ),
  );
});

test('applies local safety checks to unsafe target weight', () => {
  const result = prepare({
    ...context,
    safety: {
      ...context.safety,
      targetWeight: 45,
    },
  });

  assert.equal(result.policy.weightLossAllowed, false);
  assert.equal(result.policy.supportiveMode, true);
  assert.ok(
    result.policy.weight.reasons.includes(
      'unsafe_target_weight',
    ),
  );
});

test('preserves safety restrictions for potential minors', () => {
  const result = prepare({
    ...context,
    safety: {
      ...context.safety,
      ageGroup: 'potential_minor',
    },
    personalization: {
      ...context.personalization,
      ageGroup: 'potential_minor',
    },
  });

  assert.equal(result.policy.weightLossAllowed, false);
  assert.ok(
    result.policy.weight.reasons.includes('age_unverified'),
  );
});

test('does not retain another user profile', () => {
  prepare(context);

  const result = prepare({
    ...context,
    personalization: {
      ...context.personalization,
      dietType: 'all',
      allergies: ['eggs'],
      dislikedFoods: [],
    },
  });

  const prompt = result.messages[0].content;

  assert.ok(prompt.includes('"allergies":["eggs"]'));
  assert.ok(!prompt.includes('"allergies":["peanuts"]'));
  assert.ok(!prompt.includes('"dietType":"vegan"'));
});
