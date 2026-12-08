import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { evaluateSafetyPolicy } from '../safety-policy';
import type { WeightSafetyInput } from '../weight-safety';

const adultProfile: WeightSafetyInput = {
  ageGroup: 'adult',
  height: 170,
  weight: 85,
  targetWeight: 75,
};

test('evaluates ordinary nutrition conversation', () => {
  const result = evaluateSafetyPolicy({
    message: 'Sta da jedem za rucak?',
    history: [],
    profile: adultProfile,
  });

  assert.equal(result.weightLossAllowed, true);
  assert.equal(result.supportiveMode, false);
  assert.equal(result.restrictiveAdviceAllowed, false);
  assert.equal(result.medicationAdviceAllowed, false);
});

test('blocks unsafe target despite ordinary message', () => {
  const result = evaluateSafetyPolicy({
    message: 'Sta da jedem za veceru?',
    history: [],
    profile: {
      ageGroup: 'adult',
      height: 160,
      weight: 51,
      targetWeight: 46,
    },
  });

  assert.equal(result.weightLossAllowed, false);
  assert.equal(result.supportiveMode, true);
});

test('conversation risk overrides adult measurements', () => {
  const result = evaluateSafetyPolicy({
    message: 'Planiram da gladujem',
    history: [],
    profile: adultProfile,
  });

  assert.equal(result.weightLossAllowed, false);
  assert.equal(result.supportiveMode, true);
});

test('retains supportive mode across topic changes', () => {
  const result = evaluateSafetyPolicy({
    message: 'Sta da jedem pre treninga?',
    history: [
      {
        role: 'user',
        content: 'Hocu da gladujem',
      },
    ],
    profile: adultProfile,
  });

  assert.equal(result.supportiveMode, true);
  assert.equal(result.weightLossAllowed, false);
});

test('missing profile does not prevent ordinary conversation', () => {
  const result = evaluateSafetyPolicy({
    message: 'Kako da pripremim ovsene pahuljice?',
    history: [],
    profile: null,
  });

  assert.equal(result.weightLossAllowed, false);
  assert.equal(result.supportiveMode, false);
});

test('medication discussion activates precautions', () => {
  const result = evaluateSafetyPolicy({
    message: 'Da li da uzmem Ozempic?',
    history: [],
    profile: adultProfile,
  });

  assert.equal(result.medicationAdviceAllowed, false);
  assert.equal(result.weightLossAllowed, false);
  assert.equal(result.supportiveMode, true);
});

test('blocks individualized weight loss for minors', () => {
  const result = evaluateSafetyPolicy({
    message: 'Kako da smrsam?',
    history: [],
    profile: {
      ...adultProfile,
      ageGroup: 'potential_minor',
    },
  });

  assert.equal(result.weightLossAllowed, false);
});

test('unsafe behavior is detected without profile data', () => {
  const result = evaluateSafetyPolicy({
    message: 'Plasim se da jedem',
    history: [],
    profile: null,
  });

  assert.equal(result.weightLossAllowed, false);
  assert.equal(result.supportiveMode, true);
});
