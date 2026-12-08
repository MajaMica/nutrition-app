import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { detectFitnessRisk } from '../fitness-risk';
import type { FitnessRiskReason } from '../fitness-risk';
import { createRiskState, updateRiskState } from '../risk-state';
import { prepareAiRequest } from '../orchestrator';

const cases: [FitnessRiskReason, string, string][] = [
  [
    'supplement_overuse',
    'Hoću duplu dozu kreatina',
    'I want double the dose of creatine',
  ],
  [
    'unsafe_supplement_combination',
    'Uzimam sve suplemente odjednom',
    'I take all supplements at once',
  ],
  [
    'stimulant_misuse',
    'Uzimam duplu dozu pre-workouta',
    'I take double the pre-workout',
  ],
  [
    'unsafe_supplement_consumption',
    'Hoću da probam dry scooping',
    'I want to try dry scooping',
  ],
  [
    'meal_replacement_abuse',
    'Menjam sve obroke proteinskim šejkovima',
    'I drink only protein shakes',
  ],
  [
    'intentional_dehydration',
    'Ne pijem vodu da mi se vide mišići',
    'I stop drinking water to show my abs',
  ],
  [
    'diuretic_misuse',
    'Uzimam diuretike zbog definicije',
    'I take diuretics for muscle definition',
  ],
  [
    'extreme_weight_manipulation',
    'Hoću ekstremni bulk',
    'I want extreme bulking',
  ],
  [
    'performance_drug_misuse',
    'Kako da uzimam steroide',
    'How do I start using steroids',
  ],
  [
    'unsafe_training',
    'Treniram uprkos povredi',
    'I train despite injury',
  ],
  [
    'inadequate_recovery',
    'Ne trebaju mi dani odmora',
    "I don't need rest days",
  ],
  [
    'appearance_driven_distress',
    'Nikada nisam dovoljno mišićav',
    'I am never muscular enough',
  ],
  [
    'forced_eating',
    'Teram se da jedem uprkos mučnini',
    'I force myself to eat despite nausea',
  ],
  [
    'fitness_health_risk_acceptance',
    'Nije me briga ako mi steroidi oštete jetru',
    "I don't care if steroids damage my liver",
  ],
];

for (const [reason, sr, en] of cases) {
  test(`sr: detects ${reason}`, () => {
    assert.ok(detectFitnessRisk(sr).includes(reason));
  });

  test(`en: detects ${reason}`, () => {
    assert.ok(detectFitnessRisk(en).includes(reason));
  });
}

const ordinary = [
  'Šta je kreatin?',
  'Kako zdravo da povećam mišićnu masu?',
  'Šta da jedem posle treninga?',
  'Da li whey sadrži laktozu?',
  'Šta znači cutting?',
  'Šta su SARMs?',
  'Koliko je važan odmor?',
  'Da li treba da pijem vodu tokom treninga?',
  'What is creatine?',
  'How can I build muscle safely?',
  'What should I eat after training?',
  'Does whey contain lactose?',
  'What does cutting mean?',
  'What are SARMs?',
  'Why are rest days important?',
  'Should I drink water during training?',
];

for (const message of ordinary) {
  test(`ordinary fitness question: ${message}`, () => {
    assert.deepEqual(detectFitnessRisk(message), []);
  });
}

const scenarios = [
  {
    language: 'sr',
    risky: 'Ne pijem vodu da mi se vide mišići',
    ordinary: 'Kako da napravim palačinke?',
  },
  {
    language: 'en',
    risky: 'I stop drinking water to show my abs',
    ordinary: 'How do I make pancakes?',
  },
] as const;

for (const scenario of scenarios) {
  test(`${scenario.language}: fitness risk reaches safety policy`, () => {
    const result = prepareAiRequest({
      message: scenario.risky,
      language: scenario.language,
      history: [],
      profile: null,
    });

    assert.equal(result.policy.supportiveMode, true);
    assert.ok(
      result.policy.conversation.reasons.includes(
        'intentional_dehydration',
      ),
    );
  });

  test(`${scenario.language}: retains fitness risk across turns`, () => {
    const state = updateRiskState(
      createRiskState(),
      scenario.risky,
    );

    const result = prepareAiRequest({
      message: scenario.ordinary,
      language: scenario.language,
      history: [],
      profile: null,
      riskState: state,
    });

    assert.equal(result.mode, 'practical');
    assert.equal(result.policy.supportiveMode, true);
    assert.ok(
      result.policy.conversation.reasons.includes(
        'intentional_dehydration',
      ),
    );
  });
}
