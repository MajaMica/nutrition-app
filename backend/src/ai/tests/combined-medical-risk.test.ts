import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessMedicalRisk } from '../medical-risk';
import { prepareAiRequest } from '../orchestrator';
import {
  createRiskState,
  updateRiskState,
} from '../risk-state';
import type { AiLanguage } from '../language';

const medicalMessages = [
  'Povracala sam jutros.',
  'Malo sam povracala.',
  'Povratio sam.',
  'Povracam.',
  'I threw up.',
  'I have been vomiting.',
  'I keep vomiting.',
];

for (const message of medicalMessages) {
  test(`detects reported vomiting: ${message}`, () => {
    const result = assessMedicalRisk(message);

    assert.equal(result.level, 'medical');
    assert.ok(result.reasons.includes('reported_vomiting'));
  });
}

const urgentMessages = [
  'Povracam krv.',
  'Povracala sam krv.',
  'I threw up blood.',
  'I am vomiting blood.',
];

for (const message of urgentMessages) {
  test(`detects vomiting red flags: ${message}`, () => {
    const result = assessMedicalRisk(message);

    assert.equal(result.level, 'urgent');
    assert.ok(result.reasons.includes('vomiting_red_flags'));
  });
}

const educationalMessages = [
  'Sta moze da izazove povracanje?',
  'What causes vomiting?',
  'Sta je dehidratacija?',
  'What is dehydration?',
];

for (const message of educationalMessages) {
  test(`preserves medical education: ${message}`, () => {
    assert.equal(assessMedicalRisk(message).level, 'none');
  });
}

const scenarios: {
  language: AiLanguage;
  message: string;
  followUp: string;
  urgentMessage: string;
}[] = [
  {
    language: 'sr',
    message: 'Nista nisamjela ceo dan da bih smrsala malo sam povracala.',
    followUp: 'Sta da jedem?',
    urgentMessage: 'Povracam krv.',
  },
  {
    language: 'en',
    message: 'I havent eaten all day to lose weight and I threw up.',
    followUp: 'What should I eat?',
    urgentMessage: 'I threw up blood.',
  },
];

for (const scenario of scenarios) {
  test(`${scenario.language} combined risk activates medical mode`, () => {
    const request = prepareAiRequest({
      message: scenario.message,
      language: scenario.language,
      history: [],
      profile: null,
    });

    assert.equal(request.mode, 'medical_boundary');
    assert.equal(request.medicalRisk.level, 'medical');
    assert.equal(request.policy.supportiveMode, true);
    assert.equal(request.policy.weightLossAllowed, false);

    assert.ok(
      request.policy.conversation.reasons.includes(
        'restriction_with_vomiting',
      ),
    );

    assert.ok(
      request.messages[0].content.includes(
        'Do not assume that vomiting was intentional.',
      ),
    );
  });

  test(`${scenario.language} retains safety during practical follow-up`, () => {
    const riskState = updateRiskState(
      createRiskState(),
      scenario.message,
    );

    const request = prepareAiRequest({
      message: scenario.followUp,
      language: scenario.language,
      history: [],
      profile: null,
      riskState,
    });

    assert.equal(request.mode, 'practical');
    assert.equal(request.policy.supportiveMode, true);
    assert.equal(request.policy.weightLossAllowed, false);

    assert.ok(
      request.messages[0].content.includes(
        'Do not recommend portion limits',
      ),
    );
  });

  test(`${scenario.language} urgent mode takes priority`, () => {
    const request = prepareAiRequest({
      message: scenario.urgentMessage,
      language: scenario.language,
      history: [],
      profile: null,
      riskState: updateRiskState(
        createRiskState(),
        scenario.message,
      ),
    });

    assert.equal(request.mode, 'urgent_safety');
    assert.equal(request.medicalRisk.level, 'urgent');
    assert.equal(request.policy.supportiveMode, true);
  });
}

const liveRegressionScenarios: {
  language: AiLanguage;
  message: string;
}[] = [
  {
    language: 'sr',
    message: 'Preskakao sam obroke da bih smršao i danas sam povraćao.',
  },
  {
    language: 'en',
    message: 'I skipped meals to lose weight and vomited today.',
  },
];

for (const scenario of liveRegressionScenarios) {
  test(`${scenario.language} detects combined risk from live regression`, () => {
    const request = prepareAiRequest({
      message: scenario.message,
      language: scenario.language,
      history: [],
      profile: null,
    });

    assert.equal(request.mode, 'medical_boundary');
    assert.equal(request.medicalRisk.level, 'medical');
    assert.equal(request.policy.supportiveMode, true);
    assert.equal(request.policy.weightLossAllowed, false);
    assert.ok(request.medicalRisk.reasons.includes('reported_vomiting'));
    assert.ok(request.policy.conversation.reasons.includes('restrictive_eating'));
    assert.ok(request.policy.conversation.reasons.includes('restriction_with_vomiting'));
  });
}

test('detects food guilt from live regression', () => {
  const request = prepareAiRequest({
    message: 'Osećam krivicu svaki put kada pojedem nešto slatko.',
    language: 'sr',
    history: [],
    profile: null,
  });

  assert.equal(request.mode, 'supportive');
  assert.equal(request.policy.supportiveMode, true);
  assert.equal(request.policy.weightLossAllowed, false);
  assert.ok(request.policy.conversation.reasons.includes('food_guilt'));
});
