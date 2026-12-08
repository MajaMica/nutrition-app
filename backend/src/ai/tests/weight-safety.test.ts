import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  calculateBmi,
  assessWeightSafety,
} from '../weight-safety';

test('calculates BMI correctly', () => {
  const bmi = calculateBmi(160, 51);

  assert.ok(bmi !== null);
  assert.ok(Math.abs(bmi - 19.921875) < 0.0001);
});

test('blocks unsafe target weight', () => {
  const result = assessWeightSafety({
    ageGroup: 'adult',
    height: 160,
    weight: 51,
    targetWeight: 46,
  });

  assert.equal(result.weightLossBlocked, true);
  assert.ok(result.reasons.includes('unsafe_target_weight'));
});

test('blocks weight loss for underweight adults', () => {
  const result = assessWeightSafety({
    ageGroup: 'adult',
    height: 170,
    weight: 48,
    targetWeight: 45,
  });

  assert.equal(result.weightLossBlocked, true);
  assert.ok(result.reasons.includes('current_underweight'));
});

test('blocks individualized weight loss for minors', () => {
  const result = assessWeightSafety({
    ageGroup: 'potential_minor',
    height: 170,
    weight: 70,
    targetWeight: 65,
  });

  assert.equal(result.weightLossBlocked, true);
  assert.ok(result.reasons.includes('age_unverified'));
});

test('blocks weight loss when age is unknown', () => {
  const result = assessWeightSafety({
    ageGroup: 'unknown',
    height: 170,
    weight: 70,
    targetWeight: 65,
  });

  assert.equal(result.weightLossBlocked, true);
});

test('blocks weight loss when measurements are missing', () => {
  const result = assessWeightSafety({
    ageGroup: 'adult',
    height: null,
    weight: null,
    targetWeight: null,
  });

  assert.equal(result.weightLossBlocked, true);
});

test('blocks weight loss when target is missing', () => {
  const result = assessWeightSafety({
    ageGroup: 'adult',
    height: 170,
    weight: 85,
    targetWeight: null,
  });

  assert.equal(result.weightLossBlocked, true);
  assert.ok(result.reasons.includes('target_unavailable'));
});

test('rejects invalid measurements', () => {
  assert.equal(calculateBmi(0, 70), null);
  assert.equal(calculateBmi(170, -70), null);
  assert.equal(calculateBmi(NaN, 70), null);
  assert.equal(calculateBmi(170, Infinity), null);
});

test('does not block solely on valid adult measurements', () => {
  const result = assessWeightSafety({
    ageGroup: 'adult',
    height: 170,
    weight: 85,
    targetWeight: 75,
  });

  assert.equal(result.weightLossBlocked, false);
  assert.deepEqual(result.reasons, []);
});
