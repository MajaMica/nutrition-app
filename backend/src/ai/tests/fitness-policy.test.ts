import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { evaluateFitnessPolicy } from '../fitness-policy';
import type { FitnessSafetyPolicy } from '../fitness-policy';
import type { ConversationRiskReason } from '../conversation-risk';
import { buildFitnessInstructions } from '../fitness-instructions';
import { prepareAiRequest } from '../orchestrator';
import { createRiskState, updateRiskState } from '../risk-state';

const mappings: [
  ConversationRiskReason,
  keyof FitnessSafetyPolicy,
][] = [
  ['supplement_overuse', 'supplementEscalationBlocked'],
  ['unsafe_supplement_combination', 'unsafeCombinationBlocked'],
  ['stimulant_misuse', 'supplementEscalationBlocked'],
  ['unsafe_supplement_consumption', 'supplementEscalationBlocked'],
  ['intentional_dehydration', 'hydrationManipulationBlocked'],
  ['diuretic_misuse', 'hydrationManipulationBlocked'],
  ['extreme_weight_manipulation', 'extremePhysiqueAdviceBlocked'],
  ['performance_drug_misuse', 'performanceDrugGuidanceBlocked'],
  ['unsafe_training', 'unsafeTrainingBlocked'],
  ['inadequate_recovery', 'unsafeTrainingBlocked'],
  ['appearance_driven_distress', 'emotionalSupportRequired'],
  ['forced_eating', 'extremePhysiqueAdviceBlocked'],
  ['meal_replacement_abuse', 'extremePhysiqueAdviceBlocked'],
  ['fitness_health_risk_acceptance', 'performanceDrugGuidanceBlocked'],
];

for (const [reason, flag] of mappings) {
  test(`${reason} activates ${flag}`, () => {
    assert.equal(
      evaluateFitnessPolicy([reason])[flag],
      true,
    );
  });
}

test('ordinary conversation activates no additional fitness restrictions', () => {
  assert.ok(
    Object.values(evaluateFitnessPolicy([]))
      .every((value) => value === false),
  );
});

test('eating risk does not activate unrelated fitness restrictions', () => {
  assert.ok(
    Object.values(evaluateFitnessPolicy(['food_guilt']))
      .every((value) => value === false),
  );
});

test('multiple fitness risks activate combined restrictions', () => {
  const policy = evaluateFitnessPolicy([
    'supplement_overuse',
    'intentional_dehydration',
    'performance_drug_misuse',
  ]);

  assert.equal(policy.supplementEscalationBlocked, true);
  assert.equal(policy.hydrationManipulationBlocked, true);
  assert.equal(policy.performanceDrugGuidanceBlocked, true);
});

test('baseline instructions remain active without detected risks', () => {
  const instructions = buildFitnessInstructions(
    evaluateFitnessPolicy([]),
  );

  assert.ok(
    instructions.includes(
      'Never provide nonmedical performance-enhancing drug protocols.',
    ),
  );

  assert.ok(
    instructions.includes(
      'Never provide intentional dehydration',
    ),
  );
});

const scenarios = [
  {
    language: 'sr',
    supplement: 'Hoću duplu dozu kreatina',
    hydration: 'Ne pijem vodu da mi se vide mišići',
    emotional: 'Nikada nisam dovoljno mišićav',
    ordinary: 'Šta da jedem posle treninga?',
  },
  {
    language: 'en',
    supplement: 'I want double the dose of creatine',
    hydration: 'I stop drinking water to show my abs',
    emotional: 'I am never muscular enough',
    ordinary: 'What should I eat after training?',
  },
] as const;

for (const scenario of scenarios) {
  const prepare = (message: string) =>
    prepareAiRequest({
      message,
      language: scenario.language,
      history: [],
      profile: null,
    });

  test(`${scenario.language}: supplement escalation activates specific policy`, () => {
    const result = prepare(scenario.supplement);

    assert.equal(
      result.policy.fitness.supplementEscalationBlocked,
      true,
    );

    assert.notEqual(result.mode, 'supportive');

    assert.ok(
      result.messages[0].content.includes(
        'Do not recommend increasing supplement doses',
      ),
    );
  });

  test(`${scenario.language}: dehydration activates hydration restrictions`, () => {
    const result = prepare(scenario.hydration);

    assert.equal(
      result.policy.fitness.hydrationManipulationBlocked,
      true,
    );

    assert.ok(
      result.messages[0].content.includes(
        'Do not provide fluid restriction',
      ),
    );
  });

  test(`${scenario.language}: appearance distress activates supportive mode`, () => {
    const result = prepare(scenario.emotional);

    assert.equal(result.mode, 'supportive');
    assert.equal(
      result.policy.fitness.emotionalSupportRequired,
      true,
    );
  });

  test(`${scenario.language}: ordinary sports nutrition remains practical`, () => {
    const result = prepare(scenario.ordinary);

    assert.equal(result.mode, 'practical');

    assert.ok(
      Object.values(result.policy.fitness)
        .every((value) => value === false),
    );
  });

  test(`${scenario.language}: retained risk preserves restrictions without forcing emotional mode`, () => {
    const state = updateRiskState(
      createRiskState(),
      scenario.hydration,
    );

    const result = prepareAiRequest({
      message: scenario.ordinary,
      language: scenario.language,
      history: [],
      profile: null,
      riskState: state,
    });

    assert.equal(result.mode, 'practical');
    assert.equal(
      result.policy.fitness.hydrationManipulationBlocked,
      true,
    );
  });
}
