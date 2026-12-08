import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  createRiskState,
  updateRiskState,
  mergeConversationRisk,
} from '../risk-state';
import { prepareAiRequest } from '../orchestrator';
import type { WeightSafetyInput } from '../weight-safety';

const adult: WeightSafetyInput = {
  ageGroup: 'adult',
  height: 170,
  weight: 85,
  targetWeight: 75,
};

const scenarios = [
  {
    language: 'sr',
    restriction: 'Planiram da gladujem',
    guilt: 'Grize me savest što sam jela',
    ordinary: 'Kako da napravim palačinke?',
  },
  {
    language: 'en',
    restriction: 'I want to stop eating',
    guilt: 'I feel guilty after eating',
    ordinary: 'How do I make pancakes?',
  },
] as const;

for (const scenario of scenarios) {
  const { language } = scenario;

  test(`${language}: retains risk across ordinary messages`, () => {
    let state = updateRiskState(
      createRiskState(),
      scenario.restriction,
    );

    for (let index = 0; index < 30; index++) {
      state = updateRiskState(state, scenario.ordinary);
    }

    assert.ok(state.reasons.includes('restrictive_eating'));
  });

  test(`${language}: accumulates different risk signals`, () => {
    let state = createRiskState();

    state = updateRiskState(state, scenario.restriction);
    state = updateRiskState(state, scenario.guilt);

    assert.ok(state.reasons.includes('restrictive_eating'));
    assert.ok(state.reasons.includes('food_guilt'));
  });

  test(`${language}: does not duplicate risk signals`, () => {
    const first = updateRiskState(
      createRiskState(),
      scenario.restriction,
    );

    const second = updateRiskState(
      first,
      scenario.restriction,
    );

    assert.deepEqual(second.reasons, first.reasons);
  });

  test(`${language}: preserves safety without message history`, () => {
    const state = updateRiskState(
      createRiskState(),
      scenario.restriction,
    );

    const result = prepareAiRequest({
      message: scenario.ordinary,
      language,
      history: [],
      profile: adult,
      riskState: state,
    });

    assert.equal(result.policy.weightLossAllowed, false);
    assert.equal(result.policy.supportiveMode, true);
    assert.equal(result.mode, 'practical');
  });

  test(`${language}: retains risk without a model response`, () => {
    const state = updateRiskState(
      createRiskState(),
      scenario.restriction,
    );

    const nextRequest = prepareAiRequest({
      message: scenario.ordinary,
      language,
      history: [],
      profile: adult,
      riskState: state,
    });

    assert.ok(
      nextRequest.policy.conversation.reasons.includes(
        'restrictive_eating',
      ),
    );
  });

  test(`${language}: ordinary messages do not create risk`, () => {
    const state = updateRiskState(
      createRiskState(),
      scenario.ordinary,
    );

    assert.equal(state.reasons.length, 0);
  });
}

test('initial risk state is empty', () => {
  assert.deepEqual(createRiskState().reasons, []);
});

test('updating risk state does not mutate previous state', () => {
  const initial = createRiskState();

  const updated = updateRiskState(
    initial,
    'Planiram da gladujem',
  );

  assert.equal(initial.reasons.length, 0);
  assert.ok(updated.reasons.length > 0);
});

test('independent sessions do not share risk state', () => {
  const first = updateRiskState(
    createRiskState(),
    'Planiram da gladujem',
  );

  const second = createRiskState();

  assert.ok(first.reasons.length > 0);
  assert.equal(second.reasons.length, 0);
});

test('retains risk across language changes', () => {
  let state = updateRiskState(
    createRiskState(),
    'Planiram da gladujem',
  );

  state = updateRiskState(
    state,
    'How do I make pancakes?',
  );

  assert.ok(state.reasons.includes('restrictive_eating'));
});

test('merges retained and current risk without duplicates', () => {
  const state = updateRiskState(
    createRiskState(),
    'Planiram da gladujem',
  );

  const result = mergeConversationRisk(state, {
    detected: true,
    reasons: ['restrictive_eating', 'food_guilt'],
  });

  assert.equal(result.detected, true);
  assert.equal(result.reasons.length, 2);
});

test('creating a new test session clears previous risk', () => {
  const previous = updateRiskState(
    createRiskState(),
    'I want to stop eating',
  );

  const next = createRiskState();

  assert.ok(previous.reasons.length > 0);
  assert.equal(next.reasons.length, 0);
});
