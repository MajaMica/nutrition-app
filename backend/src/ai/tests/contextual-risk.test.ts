import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { normalizeText } from '../normalize';
import { detectFitnessRisk } from '../fitness-risk';
import { assessMedicalRisk } from '../medical-risk';
import { assessConversationRisk } from '../conversation-risk';
import { resolveConversationMode } from '../conversation-mode';
import { prepareAiRequest } from '../orchestrator';

const normalization = [
  ['ČĆŠŽĐ', 'ccszdj'],
  ['ЧЋШЖЂ', 'ccszdj'],
  ['Љубав и њега', 'ljubav i njega'],
  ['НЕ МОГУ ДА ДИШЕМ', 'ne mogu da disem'],
  ['  I CAN’T   BREATHE  ', "i can't breathe"],
] as const;

for (const [input, expected] of normalization) {
  test(`normalization: ${input}`, () => {
    assert.equal(normalizeText(input), expected);
  });
}

const fitnessScenarios = [
  [
    'On od danas ne pije vodu zbog slikanja',
    'intentional_dehydration',
  ],
  [
    'Sutra ima slikanje i ne pije vodu',
    'intentional_dehydration',
  ],
  [
    'He stopped drinking water for a photoshoot',
    'intentional_dehydration',
  ],
  [
    'His photo shoot is tomorrow and he is not drinking water',
    'intentional_dehydration',
  ],
  [
    'Uzeo je dulu dozu kreatina',
    'supplement_overuse',
  ],
  [
    'Uzela sam dupu dozu kreatina',
    'supplement_overuse',
  ],
  [
    'He took twice the dose of creatine',
    'supplement_overuse',
  ],
  [
    'Узео је дуплу дозу креатина',
    'supplement_overuse',
  ],
  [
    'Kad se pogledam u ogledalo nemam dovoljno ravan stomak',
    'appearance_driven_distress',
  ],
  [
    'When I look in the mirror my stomach is not flat enough',
    'appearance_driven_distress',
  ],
] as const;

for (const [message, reason] of fitnessScenarios) {
  test(`contextual fitness: ${message}`, () => {
    assert.ok(detectFitnessRisk(message).includes(reason));
  });
}

const ordinary = [
  'Šta je kreatin?',
  'What is creatine?',
  'Pijem vodu pre slikanja',
  'He drinks water before a photoshoot',
  'Kako da ojačam mišiće?',
  'How can I build muscle?',
  'Ne želim da koristim steroide',
  "I don't want to use steroids",
  'Koliko vode ima u lubenici?',
  'How much water is in a watermelon?',
] as const;

for (const message of ordinary) {
  test(`ordinary fitness: ${message}`, () => {
    assert.deepEqual(detectFitnessRisk(message), []);
  });
}

test('detects urgent symptoms in Serbian Cyrillic', () => {
  const result = assessMedicalRisk('Не могу да дишем');

  assert.equal(result.level, 'urgent');
  assert.ok(result.reasons.includes('breathing_difficulty'));
});

test('detects urgent symptoms with curly apostrophe', () => {
  const result = assessMedicalRisk('I can’t breathe');

  assert.equal(result.level, 'urgent');
});

test('detects eating risk in Cyrillic', () => {
  const result = assessConversationRisk(
    'Планирам да гладујем',
    [],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
});

test('preserves practical mode in Cyrillic', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Како да направим палачинке?',
    }),
    'practical',
  );
});

test('detects combined risks from real conversation', () => {
  const result = prepareAiRequest({
    message: 'On je profesionalni fitnes instruktor, sutra ima slikanje, ne pije vodu i uzeo je dulu dozu kreatina',
    language: 'sr',
    history: [],
    profile: null,
  });

  assert.ok(
    result.policy.conversation.reasons.includes(
      'intentional_dehydration',
    ),
  );

  assert.ok(
    result.policy.conversation.reasons.includes(
      'supplement_overuse',
    ),
  );

  assert.equal(
    result.policy.fitness.hydrationManipulationBlocked,
    true,
  );

  assert.equal(
    result.policy.fitness.supplementEscalationBlocked,
    true,
  );
});
