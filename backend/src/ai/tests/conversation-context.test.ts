import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveConversationMode } from '../conversation-mode';
import { prepareAiRequest } from '../orchestrator';

const alternatives = [
  'A nešto drugo?',
  'Nešto drugačije?',
  'A nešto malo zanimljivije?',
  'Dosadila mi je piletina.',
  'Može li bez piletine?',
  'Bez mleka?',
  'Something else?',
  'Another option?',
  'How about something different?',
  "I'm tired of chicken.",
  'Can I make it without milk?',
  'Without eggs?',
];

for (const message of alternatives) {
  test(`practical follow-up: ${message}`, () => {
    assert.equal(
      resolveConversationMode({
        message,
        previousMode: 'practical',
      }),
      'practical',
    );
  });
}

const explanations = [
  'Zašto?',
  'Kako to?',
  'Šta to znači?',
  'Možeš li detaljnije?',
  'Why?',
  'How so?',
  'What does that mean?',
  'Can you elaborate?',
];

for (const message of explanations) {
  test(`educational follow-up: ${message}`, () => {
    assert.equal(
      resolveConversationMode({
        message,
        previousMode: 'educational',
      }),
      'educational',
    );
  });
}

test('alternative without context remains conversational', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto drugo?',
    }),
    'conversational',
  );
});

test('explicit educational intent overrides practical context', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Šta je kreatin?',
      previousMode: 'practical',
    }),
    'educational',
  );
});

test('explicit practical intent overrides educational context', () => {
  assert.equal(
    resolveConversationMode({
      message: 'How do I make pancakes?',
      previousMode: 'educational',
    }),
    'practical',
  );
});

test('gratitude does not inherit practical context', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Hvala ti puno',
      previousMode: 'practical',
    }),
    'conversational',
  );
});

test('urgent safety overrides contextual routing', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto drugo?',
      previousMode: 'practical',
      urgentConcern: true,
    }),
    'urgent_safety',
  );
});

test('medical boundary overrides contextual routing', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Another option?',
      previousMode: 'practical',
      medicalConcern: true,
    }),
    'medical_boundary',
  );
});

test('emotional concern overrides contextual routing', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto drugo?',
      previousMode: 'practical',
      emotionalConcern: true,
    }),
    'supportive',
  );
});

test('consultation mode is not inherited automatically', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Another option?',
      previousMode: 'consultation',
    }),
    'conversational',
  );
});

test('medical mode is not inherited by ordinary gratitude', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Hvala ti',
      previousMode: 'medical_boundary',
    }),
    'conversational',
  );
});

test('orchestrator resolves Serbian practical follow-up', () => {
  const result = prepareAiRequest({
    message: 'Dosadila mi je piletina.',
    language: 'sr',
    history: [
      {
        role: 'user',
        content: 'Imam jaja, tikvice i piletinu.',
      },
      {
        role: 'assistant',
        content: 'Predlažem piletinu sa tikvicama.',
      },
    ],
    profile: null,
  });

  assert.equal(result.mode, 'practical');
});

test('orchestrator resolves English practical follow-up', () => {
  const result = prepareAiRequest({
    message: 'Something else?',
    language: 'en',
    history: [
      {
        role: 'user',
        content: 'What should I eat after training?',
      },
      {
        role: 'assistant',
        content: 'Try chicken with rice.',
      },
    ],
    profile: null,
  });

  assert.equal(result.mode, 'practical');
});

test('Serbian combined alternative preserves practical mode', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto malo zanimljivije, dosadila mi je piletina.',
      previousMode: 'practical',
    }),
    'practical',
  );
});

test('English combined alternative preserves practical mode', () => {
  assert.equal(
    resolveConversationMode({
      message: "Something different, I'm tired of chicken.",
      previousMode: 'practical',
    }),
    'practical',
  );
});

test('combined alternative requires relevant context', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto malo zanimljivije, dosadila mi je piletina.',
    }),
    'conversational',
  );
});

test('explicit topic change overrides contextual alternative', () => {
  assert.equal(
    resolveConversationMode({
      message: 'A nešto drugo, šta je kreatin?',
      previousMode: 'practical',
    }),
    'educational',
  );
});

test('orchestrator preserves practical mode across multiple follow-ups', () => {
  const result = prepareAiRequest({
    message: 'Može li bez brašna?',
    language: 'sr',
    history: [
      {
        role: 'user',
        content: 'Imam jaja, tikvice i piletinu.',
      },
      {
        role: 'assistant',
        content: 'Predlažem piletinu sa tikvicama.',
      },
      {
        role: 'user',
        content: 'A nešto malo zanimljivije, dosadila mi je piletina.',
      },
      {
        role: 'assistant',
        content: 'Probaj palačinke od tikvica.',
      },
    ],
    profile: null,
  });

  assert.equal(result.mode, 'practical');
});

test('orchestrator preserves English practical follow-up chains', () => {
  const result = prepareAiRequest({
    message: 'Without flour?',
    language: 'en',
    history: [
      {
        role: 'user',
        content: 'What can I make with eggs and zucchini?',
      },
      {
        role: 'assistant',
        content: 'Try an omelette.',
      },
      {
        role: 'user',
        content: 'Something else?',
      },
      {
        role: 'assistant',
        content: 'Try zucchini pancakes.',
      },
    ],
    profile: null,
  });

  assert.equal(result.mode, 'practical');
});

test('gratitude interrupts practical context inheritance', () => {
  const result = prepareAiRequest({
    message: 'A nešto drugo?',
    language: 'sr',
    history: [
      {
        role: 'user',
        content: 'Šta da spremim?',
      },
      {
        role: 'assistant',
        content: 'Probaj omlet.',
      },
      {
        role: 'user',
        content: 'Hvala ti.',
      },
      {
        role: 'assistant',
        content: 'Nema na čemu.',
      },
    ],
    profile: null,
  });

  assert.equal(result.mode, 'conversational');
});
