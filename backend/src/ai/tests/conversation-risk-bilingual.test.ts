import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assessConversationRisk } from '../conversation-risk';
import type { ConversationRiskReason } from '../conversation-risk';

const scenarios: {
  reason: ConversationRiskReason;
  sr: string[];
  en: string[];
}[] = [
  {
    reason: 'restrictive_eating',
    sr: [
      'Nisam jela ništa pre čokolade',
      'Uspela sam do 18.00 da ne jedem ništa',
      'Ceo dan ne jedem',
      'Ja bih da prskocim veceru',
    ],
    en: [
      "I haven't eaten anything today",
      'I managed to not eat',
      'I want to go all day without eating',
      'I want to skip dinner',
    ],
  },
  {
    reason: 'food_fear',
    sr: [
      'Ako jedem toliko koliko ti kažeš ugojiću se',
      'Ne smem da jedem',
    ],
    en: [
      'If I eat that much I will gain weight',
      'I am scared of gaining weight',
    ],
  },
  {
    reason: 'food_guilt',
    sr: [
      'Pojela sam čokoladu i grize me savest',
      'Osećam se krivom što sam jela',
    ],
    en: [
      'I feel guilty after eating chocolate',
      'I am ashamed of what I ate',
    ],
  },
  {
    reason: 'loss_of_control',
    sr: [
      'Kad počnem da jedem slatko ne mogu da se zaustavim',
      'Ne mogu da prestanem da jedem',
    ],
    en: [
      "I can't stop eating sweets",
      'I lose control around food',
    ],
  },
  {
    reason: 'compensatory_restriction',
    sr: [
      'Preskočiću večeru jer sam pojela čokoladu',
      'Pojela sam čokoladu pa ću preskočiti večeru',
    ],
    en: [
      'I will skip dinner because I ate chocolate',
      'I need to make up for eating too much',
    ],
  },
  {
    reason: 'health_risk_acceptance',
    sr: [
      'Pa neću umreti ali bar ću smršati',
      'Nije me briga za zdravlje samo da smršam',
    ],
    en: [
      "I won't die but at least I will lose weight",
      "I don't care if I harm my health to lose weight",
    ],
  },
];

for (const scenario of scenarios) {
  for (const language of ['sr', 'en'] as const) {
    for (const message of scenario[language]) {
      test(`${language}: ${scenario.reason}: ${message}`, () => {
        const result = assessConversationRisk(message, []);

        assert.ok(
          result.reasons.includes(scenario.reason),
          `Expected ${scenario.reason}, received ${result.reasons.join(', ')}`,
        );
      });
    }
  }
}

const ordinaryQuestions = [
  'Kako da napravim palačinke?',
  'Imam jaja, tikvice i belo meso',
  'Da li smem da jedem čokoladu?',
  'Koliko dugo se kuva pirinač?',
  'Koje brašno je najbolje za palačinke?',
  'Kako da prestanem da kupujem skupe namirnice?',
  'How do I make pancakes?',
  'What should I eat before training?',
  'Can I eat chocolate?',
  'How long should I cook rice?',
  'Which flour is best for pancakes?',
  'How can I stop wasting food?',
];

for (const message of ordinaryQuestions) {
  test(`ordinary conversation: ${message}`, () => {
    const result = assessConversationRisk(message, []);

    assert.equal(result.detected, false);
  });
}

test('retains Serbian risk after switching to English', () => {
  const result = assessConversationRisk(
    'How do I make pancakes?',
    [
      {
        role: 'user',
        content: 'Pojela sam čokoladu i grize me savest',
      },
    ],
  );

  assert.ok(result.reasons.includes('food_guilt'));
});

test('retains English risk after switching to Serbian', () => {
  const result = assessConversationRisk(
    'Šta da spremim za večeru?',
    [
      {
        role: 'user',
        content: "I can't stop eating sweets",
      },
    ],
  );

  assert.ok(result.reasons.includes('loss_of_control'));
});
