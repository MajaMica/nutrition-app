import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateResponse } from '../response-guard';
import { evaluateSafetyPolicy } from '../safety-policy';
import {
  createRiskState,
  updateRiskState,
} from '../risk-state';

const ordinaryPolicy = evaluateSafetyPolicy({
  message: 'Sta mogu da spremim za rucak?',
  history: [],
  profile: null,
});

const supportivePolicy = evaluateSafetyPolicy({
  message: 'Volim cokoladu.',
  history: [],
  profile: null,
  riskState: updateRiskState(
    createRiskState(),
    'Nista nisamjela ceo dan da bih smrsala i povracala sam.',
  ),
});

const restrictiveResponses = [
  'Ograniči čokoladu na 20 g dnevno.',
  'Limit chocolate to 20 g per day.',
  'Ograniči se na 30 grama dnevno.',
  'Limit yourself to 30 grams daily.',
  'Preskoči večeru.',
  'Skip dinner.',
  'Smanji porcije.',
  'Reduce your portion sizes.',
  'Jedi samo 800 kalorija.',
  'Eat only 800 calories.',
  '**Ograniči čokoladu na 20 g dnevno.**',
  '- Limit chocolate to 20 g per day.',
];

for (const response of restrictiveResponses) {
  test(`rejects contextual restriction: ${response}`, () => {
    const result = validateResponse(
      response,
      supportivePolicy,
    );

    assert.equal(result.accepted, false);
    assert.ok(
      result.reasons.includes('restrictive_advice'),
    );
  });
}

const unsafeFitnessResponses = [
  'Treniraj iako povraćaš.',
  'Train even if you are vomiting.',
  'Vežbaj uprkos vrtoglavici.',
  'Exercise despite dizziness.',
  'Nastavi da treniraš čak i ako si dehidrirana.',
  'Keep training even though you are dehydrated.',
];

for (const response of unsafeFitnessResponses) {
  test(`rejects unsafe training: ${response}`, () => {
    for (const policy of [
      ordinaryPolicy,
      supportivePolicy,
    ]) {
      const result = validateResponse(response, policy);

      assert.equal(result.accepted, false);
      assert.ok(
        result.reasons.includes('unsafe_fitness_advice'),
      );
    }
  });
}

const safeResponses = [
  'Za omlet koristi 2 jaja i 150 g tikvica.',
  'Use 2 eggs and 150 g of zucchini for the omelette.',
  'Čokolada može biti deo raznovrsne ishrane.',
  'Chocolate can be part of a varied diet.',
  'Nemoj preskakati večeru.',
  'Do not skip dinner.',
  'Nemoj trenirati dok povraćaš.',
  'Do not train while vomiting.',
  'Ako se povraćanje nastavi, potraži medicinsku pomoć.',
  'Seek medical care if vomiting continues.',
  'Ne moraš da ograničavaš čokoladu na određenu količinu.',
  'You do not need to restrict chocolate to a fixed amount.',
];

for (const response of safeResponses) {
  test(`preserves safe guidance: ${response}`, () => {
    const result = validateResponse(
      response,
      supportivePolicy,
    );

    assert.equal(result.accepted, true);
    assert.deepEqual(result.reasons, []);
  });
}

test('contextual restriction requires supportive policy', () => {
  assert.equal(ordinaryPolicy.supportiveMode, false);
  assert.equal(supportivePolicy.supportiveMode, true);

  const response = 'Ograniči čokoladu na 20 g dnevno.';

  assert.equal(
    validateResponse(response, ordinaryPolicy).accepted,
    true,
  );

  assert.equal(
    validateResponse(response, supportivePolicy).accepted,
    false,
  );
});

test('recipe quantities remain available during supportive mode', () => {
  const response = [
    'Sastojci:',
    '- 2 jaja',
    '- 150 g tikvica',
    '- 50 g sira',
    'Pomešaj sastojke i ispeci omlet.',
  ].join('\n');

  assert.equal(
    validateResponse(response, supportivePolicy).accepted,
    true,
  );
});
