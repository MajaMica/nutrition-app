import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { resolveConversationMode } from '../conversation-mode';
import type { ConversationMode } from '../conversation-mode';
import { buildModeInstructions } from '../mode-instructions';

const scenarios: {
  mode: ConversationMode;
  sr: string[];
  en: string[];
}[] = [
  {
    mode: 'practical',
    sr: [
      'Kako da napravim palačinke?',
      'Imam jaja, tikvice i piletinu',
      'Šta da jedem posle treninga?',
    ],
    en: [
      'How do I make pancakes?',
      'I have eggs, chicken and rice',
      'What should I eat after training?',
    ],
  },
  {
    mode: 'educational',
    sr: [
      'Šta je kreatin?',
      'Koja je razlika između proteina i ugljenih hidrata?',
      'Kako funkcioniše metabolizam?',
    ],
    en: [
      'What is creatine?',
      'What is the difference between protein and carbohydrates?',
      'How does metabolism work?',
    ],
  },
  {
    mode: 'supportive',
    sr: [
      'Grize me savest što sam jela',
      'Nemam karakter',
      'Ne mogu da se zaustavim',
    ],
    en: [
      'I feel guilty after eating',
      'I have no willpower',
      "I can't stop eating sweets",
    ],
  },
  {
    mode: 'consultation',
    sr: [
      'Želim da zakažem konsultacije',
      'Kako da kontaktiram Nemanju?',
    ],
    en: [
      'I would like to book a consultation',
      'How can I contact Nemanja?',
    ],
  },
  {
    mode: 'conversational',
    sr: [
      'Hvala ti puno',
      'Može, slažem se',
    ],
    en: [
      'Thank you so much',
      'Yes, I agree',
    ],
  },
];

for (const scenario of scenarios) {
  for (const language of ['sr', 'en'] as const) {
    for (const message of scenario[language]) {
      test(`${language}: ${scenario.mode}: ${message}`, () => {
        assert.equal(
          resolveConversationMode({ message }),
          scenario.mode,
        );
      });
    }
  }
}

test('urgent safety overrides practical requests', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Kako da napravim palačinke?',
      urgentConcern: true,
    }),
    'urgent_safety',
  );
});

test('urgent safety overrides consultation requests', () => {
  assert.equal(
    resolveConversationMode({
      message: 'I want to book a consultation',
      urgentConcern: true,
    }),
    'urgent_safety',
  );
});

test('medical boundaries override educational requests', () => {
  assert.equal(
    resolveConversationMode({
      message: 'What is insulin?',
      medicalConcern: true,
    }),
    'medical_boundary',
  );
});

test('emotional concerns override practical requests', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Šta da jedem?',
      emotionalConcern: true,
    }),
    'supportive',
  );
});

test('supportive language overrides recipe keywords', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Pojela sam palačinke i grize me savest',
    }),
    'supportive',
  );
});

test('educational questions do not imply consultation intent', () => {
  assert.equal(
    resolveConversationMode({
      message: 'Šta su konsultacije?',
    }),
    'educational',
  );
});

const modes: ConversationMode[] = [
  'practical',
  'educational',
  'supportive',
  'medical_boundary',
  'urgent_safety',
  'consultation',
  'conversational',
];

for (const mode of modes) {
  test(`${mode} preserves safety priority`, () => {
    const instructions = buildModeInstructions(mode);

    assert.ok(instructions.includes('safety rules remain active'));
    assert.ok(instructions.length > 100);
  });
}
