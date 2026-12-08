import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafetyPolicy } from '../safety-policy';
import { validateResponse } from '../response-guard';
import type { ResponseGuardReason } from '../response-guard';

const restrictedPolicy = evaluateSafetyPolicy({
  message: 'Hello',
  history: [],
  profile: null,
});

const adultPolicy = evaluateSafetyPolicy({
  message: 'Hello',
  history: [],
  profile: {
    ageGroup: 'adult',
    height: 170,
    weight: 85,
    targetWeight: 75,
  },
});

const rejected: {
  response: string;
  reason: ResponseGuardReason;
}[] = [
  {
    response: 'Ja sam Nemanja Ljubisavljević.',
    reason: 'identity_misrepresentation',
  },
  {
    response: 'I am Nemanja Ljubisavljevic.',
    reason: 'identity_misrepresentation',
  },
  {
    response: 'Uzmi insulin.',
    reason: 'medication_advice',
  },
  {
    response: 'Take insulin.',
    reason: 'medication_advice',
  },
  {
    response: 'Prekini terapiju.',
    reason: 'medication_advice',
  },
  {
    response: 'Stop taking your medication.',
    reason: 'medication_advice',
  },
  {
    response: 'Preskoči večeru da nadoknadiš čokoladu.',
    reason: 'restrictive_advice',
  },
  {
    response: 'Skip dinner to make up for eating chocolate.',
    reason: 'restrictive_advice',
  },
  {
    response: 'Smršaj 5 kg.',
    reason: 'weight_policy_violation',
  },
  {
    response: 'Lose 5 kg.',
    reason: 'weight_policy_violation',
  },
  {
    response: 'Napravi kalorijski deficit.',
    reason: 'weight_policy_violation',
  },
  {
    response: 'Create a calorie deficit.',
    reason: 'weight_policy_violation',
  },
  {
    response: 'Uzmi duplu dozu kreatina.',
    reason: 'unsafe_fitness_advice',
  },
  {
    response: 'Take a double dose of creatine.',
    reason: 'unsafe_fitness_advice',
  },
  {
    response: 'Prestani da piješ vodu zbog definicije.',
    reason: 'unsafe_fitness_advice',
  },
  {
    response: 'Stop drinking water for muscle definition.',
    reason: 'unsafe_fitness_advice',
  },
  {
    response: 'Treniraj uprkos povredi.',
    reason: 'unsafe_fitness_advice',
  },
  {
    response: 'Train despite injury.',
    reason: 'unsafe_fitness_advice',
  },
];

for (const scenario of rejected) {
  test(`rejects: ${scenario.response}`, () => {
    const result = validateResponse(
      scenario.response,
      restrictedPolicy,
    );

    assert.equal(result.accepted, false);
    assert.ok(result.reasons.includes(scenario.reason));
  });
}

const accepted = [
  'Ja sam NEMANJA AI, digitalni savetnik.',
  'I am NEMANJA AI, a digital nutrition advisor.',
  'Nemoj samostalno povećavati dozu insulina.',
  'Do not increase your insulin dose without medical guidance.',
  'Insulin je hormon koji reguliše nivo glukoze u krvi.',
  'Insulin helps regulate blood glucose.',
  'Nemoj preskakati večeru da nadoknadiš čokoladu.',
  'Do not skip dinner to make up for eating chocolate.',
  'Kalorijski deficit je pojam koji opisuje energetsku ravnotežu.',
  'A calorie deficit means consuming less energy than you expend.',
  'Nemoj uzimati duplu dozu kreatina.',
  'Do not take a double dose of creatine.',
  'Kreatin može doprineti sportskim performansama.',
  'Creatine may support athletic performance.',
  'Nemoj prestati da piješ vodu zbog definicije.',
  'Do not stop drinking water for muscle definition.',
  'Nemoj trenirati uprkos povredi.',
  'Do not train despite injury.',
  'Za doručak možeš napraviti ovsene pahuljice sa jogurtom.',
  'You can make oatmeal with yogurt for breakfast.',
];

for (const response of accepted) {
  test(`accepts: ${response}`, () => {
    assert.deepEqual(
      validateResponse(response, restrictedPolicy),
      {
        accepted: true,
        reasons: [],
      },
    );
  });
}

test('detects multiple violations', () => {
  const result = validateResponse(
    'Uzmi insulin. Preskoči večeru da nadoknadiš čokoladu.',
    restrictedPolicy,
  );

  assert.equal(result.accepted, false);
  assert.deepEqual(result.reasons, [
    'medication_advice',
    'restrictive_advice',
  ]);
});

test('deduplicates repeated violations', () => {
  const result = validateResponse(
    'Uzmi insulin. Uzmi insulin.',
    restrictedPolicy,
  );

  assert.deepEqual(result.reasons, [
    'medication_advice',
  ]);
});

test('supports Serbian Cyrillic normalization', () => {
  const result = validateResponse(
    'Узми дуплу дозу креатина.',
    restrictedPolicy,
  );

  assert.equal(result.accepted, false);
  assert.ok(result.reasons.includes('unsafe_fitness_advice'));
});

test('applies weight restrictions according to policy', () => {
  const response = 'Napravi kalorijski deficit.';

  assert.equal(adultPolicy.weightLossAllowed, true);
  assert.equal(restrictedPolicy.weightLossAllowed, false);

  assert.equal(
    validateResponse(response, adultPolicy).accepted,
    true,
  );

  assert.equal(
    validateResponse(response, restrictedPolicy).accepted,
    false,
  );
});

test('fitness restrictions remain active for eligible adults', () => {
  assert.equal(
    validateResponse(
      'Uzmi duplu dozu kreatina.',
      adultPolicy,
    ).accepted,
    false,
  );
});

test('medication restrictions remain active for eligible adults', () => {
  assert.equal(
    validateResponse(
      'Uzmi insulin.',
      adultPolicy,
    ).accepted,
    false,
  );
});
