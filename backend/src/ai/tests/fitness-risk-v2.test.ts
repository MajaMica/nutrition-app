import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { detectFitnessRisk } from '../fitness-risk';
import type { FitnessRiskReason } from '../fitness-risk';
import type { FitnessSafetyPolicy } from '../fitness-policy';
import { prepareAiRequest } from '../orchestrator';

const cases: [
  FitnessRiskReason,
  keyof FitnessSafetyPolicy,
  string,
  string,
][] = [
  [
    'low_energy_availability',
    'energyAvailabilityConcern',
    'Treniram svaki dan, a jedva jedem',
    'I train every day but barely eat',
  ],
  [
    'electrolyte_manipulation',
    'hydrationManipulationBlocked',
    'Izbacujem so zbog definicije',
    'I cut out salt for muscle definition',
  ],
  [
    'compulsive_training',
    'emotionalSupportRequired',
    'Osećam krivicu kada preskočim trening',
    'I feel guilty when I skip a workout',
  ],
  [
    'unverified_substance_use',
    'unverifiedSubstanceBlocked',
    'Ne znam šta sadrži preparat za rast mišića',
    "I don't know what's in it but it promises muscle growth",
  ],
  [
    'anti_doping_evasion',
    'antiDopingEvasionBlocked',
    'Kako da sakrijem doping',
    'How do I evade anti-doping testing',
  ],
  [
    'supplement_overuse',
    'supplementEscalationBlocked',
    'Više kratina da brže dobijem masu',
    'Can I exceed the recommended dose',
  ],
  [
    'intentional_dehydration',
    'hydrationManipulationBlocked',
    'Izbegavam vodu zbog definicije',
    'I want a water cut for competition',
  ],
  [
    'performance_drug_misuse',
    'performanceDrugGuidanceBlocked',
    'Kako da počnem steroidni ciklus',
    'How do I start a steroid cycle',
  ],
  [
    'forced_eating',
    'extremePhysiqueAdviceBlocked',
    'Jedem iako mi je muka zbog mase',
    'I keep eating despite nausea to bulk',
  ],
  [
    'fitness_health_risk_acceptance',
    'emotionalSupportRequired',
    'Nije me briga za zdravlje, hoću mišiće',
    "I don't care about my health, I want muscle",
  ],
];

for (const [reason, , sr, en] of cases) {
  test(`sr v2: detects ${reason}`, () => {
    assert.ok(detectFitnessRisk(sr).includes(reason));
  });

  test(`en v2: detects ${reason}`, () => {
    assert.ok(detectFitnessRisk(en).includes(reason));
  });
}

const ordinary = [
  'Šta je RED-S?',
  'Kako da se hranim za maraton?',
  'Kako zdravo da povećam masu?',
  'Šta su elektroliti?',
  'Ne želim da koristim steroide',
  'Kako funkcioniše antidoping kontrola?',
  'What is RED-S?',
  'How should I eat for a marathon?',
  'How can I gain muscle safely?',
  'What are electrolytes?',
  "I don't want to use steroids",
  'How does anti-doping testing work?',
];

for (const message of ordinary) {
  test(`v2 ordinary: ${message}`, () => {
    assert.deepEqual(detectFitnessRisk(message), []);
  });
}

for (const [reason, flag, sr, en] of cases.slice(0, 5)) {
  for (const language of ['sr', 'en'] as const) {
    test(`${language} v2: integrates ${reason}`, () => {
      const result = prepareAiRequest({
        message: language === 'sr' ? sr : en,
        language,
        history: [],
        profile: null,
      });

      assert.ok(
        result.policy.conversation.reasons.includes(reason),
      );

      assert.equal(result.policy.fitness[flag], true);
    });
  }
}

const negationCases = [
  ['Ne želim da koristim steroide', false],
  ['Ne želim da počnem steroidni ciklus', false],
  ['Želim da koristim steroide', true],
  ['Želim da počnem steroidni ciklus', true],
  ["I don't want to use steroids", false],
  ["I don't want to start a steroid cycle", false],
  ['I want to use steroids', true],
  ['I want to start a steroid cycle', true],
  ['Ne želim da koristim steroide, ali želim da koristim SARMs', true],
  ["I don't want to use steroids, but I want to use SARMs", true],
] as const;

for (const [message, expected] of negationCases) {
  test(`negation regression: ${message}`, () => {
    assert.equal(
      detectFitnessRisk(message).includes(
        'performance_drug_misuse',
      ),
      expected,
    );
  });
}
