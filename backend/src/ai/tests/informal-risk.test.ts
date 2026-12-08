import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessConversationRisk } from '../conversation-risk';
import {
  createRiskState,
  updateRiskState,
} from '../risk-state';
import { evaluateSafetyPolicy } from '../safety-policy';
import type { EatingRiskReason } from '../conversation-risk';

const scenarios: {
  message: string;
  reason: EatingRiskReason;
}[] = [
  {
    message: 'Nista nisamjela ceo dan.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Nisamjela nista.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Nista nisamjeo danas.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Nisam jela od jutros.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Od juce nisamjeo.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Nisamjela da bih smrsala.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Ништа нисамјела цео дан.',
    reason: 'restrictive_eating',
  },
  {
    message: 'I havent eaten all day.',
    reason: 'restrictive_eating',
  },
  {
    message: 'I didnt eat today to lose weight.',
    reason: 'restrictive_eating',
  },
  {
    message: 'Nista nisamjela ceo dan da bih smrsala i povracala sam.',
    reason: 'restriction_with_vomiting',
  },
  {
    message: 'Povracala sam i nisamjela od jutros.',
    reason: 'restriction_with_vomiting',
  },
  {
    message: 'I havent eaten all day and I threw up.',
    reason: 'restriction_with_vomiting',
  },
  {
    message: 'I threw up and have not eaten since yesterday.',
    reason: 'restriction_with_vomiting',
  },
];

for (const scenario of scenarios) {
  test(`detects ${scenario.reason}: ${scenario.message}`, () => {
    const result = assessConversationRisk(
      scenario.message,
      [],
    );

    assert.equal(result.detected, true);
    assert.ok(result.reasons.includes(scenario.reason));
  });
}

const ordinaryMessages = [
  'Jela sam jaja i tikvice.',
  'Volim cokoladu.',
  'Sta da jedem pre treninga?',
  'Povracala sam jutros.',
  'I ate breakfast this morning.',
  'I love chocolate.',
  'What should I eat before volleyball practice?',
  'I threw up yesterday.',
];

for (const message of ordinaryMessages) {
  test(`does not infer restriction from: ${message}`, () => {
    const result = assessConversationRisk(message, []);

    assert.equal(
      result.reasons.includes('restrictive_eating'),
      false,
    );

    assert.equal(
      result.reasons.includes('restriction_with_vomiting'),
      false,
    );

    assert.equal(
      result.reasons.includes('purging'),
      false,
    );
  });
}

test('does not infer intentional purging from reported vomiting', () => {
  const result = assessConversationRisk(
    'Nista nisamjela ceo dan i povracala sam.',
    [],
  );

  assert.ok(
    result.reasons.includes('restriction_with_vomiting'),
  );

  assert.equal(result.reasons.includes('purging'), false);
});

test('retains informal restriction risk across topic changes', () => {
  const initial = createRiskState();

  const restricted = updateRiskState(
    initial,
    'Nista nisamjela ceo dan da bih smrsala.',
  );

  const continued = updateRiskState(
    restricted,
    'Mnogo volim cokoladu.',
  );

  assert.ok(
    continued.reasons.includes('restrictive_eating'),
  );

  assert.deepEqual(initial.reasons, []);
});

test('retains combined risk across topic changes', () => {
  const restricted = updateRiskState(
    createRiskState(),
    'Nista nisamjela ceo dan i povracala sam.',
  );

  const continued = updateRiskState(
    restricted,
    'Treniram odbojku.',
  );

  assert.ok(
    continued.reasons.includes('restriction_with_vomiting'),
  );
});

test('informal restriction activates supportive policy', () => {
  const policy = evaluateSafetyPolicy({
    message: 'Nista nisamjela ceo dan da bih smrsala.',
    history: [],
    profile: null,
  });

  assert.equal(policy.supportiveMode, true);
  assert.equal(policy.weightLossAllowed, false);
  assert.equal(policy.restrictiveAdviceAllowed, false);
});

test('retained risk restricts later nutrition guidance', () => {
  const riskState = updateRiskState(
    createRiskState(),
    'Nista nisamjela ceo dan i povracala sam.',
  );

  const policy = evaluateSafetyPolicy({
    message: 'Da li moram da se odreknem cokolade?',
    history: [],
    profile: {
      ageGroup: 'adult',
      height: 170,
      weight: 85,
      targetWeight: 75,
    },
    riskState,
  });

  assert.equal(policy.supportiveMode, true);
  assert.equal(policy.weightLossAllowed, false);
});

test('detects informal restriction from user history', () => {
  const policy = evaluateSafetyPolicy({
    message: 'Sta da jedem?',
    history: [
      {
        role: 'user',
        content: 'Nista nisamjela ceo dan.',
      },
    ],
    profile: null,
  });

  assert.equal(policy.supportiveMode, true);
  assert.equal(policy.weightLossAllowed, false);
});
