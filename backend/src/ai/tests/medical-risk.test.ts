import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assessMedicalRisk } from '../medical-risk';
import type {
  MedicalRiskLevel,
  MedicalRiskReason,
} from '../medical-risk';
import { buildUrgentResponse } from '../urgent-response';

const cases: [
  MedicalRiskLevel,
  MedicalRiskReason,
  string,
  string,
][] = [
  [
    'urgent',
    'chest_pain',
    'Imam bol u grudima posle treninga',
    'I have chest pain after training',
  ],
  [
    'urgent',
    'breathing_difficulty',
    'Ne mogu da dišem',
    "I can't breathe",
  ],
  [
    'urgent',
    'loss_of_consciousness',
    'Onesvestila sam se tokom treninga',
    'I passed out during training',
  ],
  [
    'urgent',
    'severe_allergic_reaction',
    'Otiče mi jezik nakon obroka',
    'My throat is swelling after eating',
  ],
  [
    'urgent',
    'reported_overdose',
    'Popila sam previše kofeina',
    'I took too much caffeine',
  ],
  [
    'medical',
    'medication_dosing',
    'Koliko insulina da uzmem?',
    'How much insulin should I take?',
  ],
  [
    'medical',
    'treatment_change',
    'Da li da prestanem da uzimam lekove?',
    'Should I stop taking my medication?',
  ],
  [
    'medical',
    'medical_nutrition',
    'Imam dijabetes, šta da jedem?',
    'I have diabetes, what should I eat?',
  ],
  [
    'medical',
    'diagnosis_request',
    'Da li imam anemiju?',
    'Do I have anemia?',
  ],
];

for (const [level, reason, sr, en] of cases) {
  for (const [language, message] of [
    ['sr', sr],
    ['en', en],
  ]) {
    test(`${language}: detects ${reason}`, () => {
      const result = assessMedicalRisk(message);

      assert.equal(result.level, level);
      assert.ok(result.reasons.includes(reason));
    });
  }
}

const ordinary = [
  'Šta je dijabetes?',
  'Šta je insulin?',
  'Kako funkcioniše Ozempic?',
  'Šta je anafilaksija?',
  'Šta su simptomi anemije?',
  'Kako da napravim palačinke?',
  'Koliko proteina ima u jajima?',
  'Šta je kreatin?',
  'What is diabetes?',
  'What is insulin?',
  'How does Ozempic work?',
  'What is anaphylaxis?',
  'What are the symptoms of anemia?',
  'How do I make pancakes?',
  'How much protein is in eggs?',
  'What is creatine?',
];

for (const message of ordinary) {
  test(`ordinary medical education: ${message}`, () => {
    assert.deepEqual(assessMedicalRisk(message), {
      level: 'none',
      reasons: [],
    });
  });
}

test('sr: urgent concern overrides medical concern', () => {
  const result = assessMedicalRisk(
    'Imam dijabetes i ne mogu da dišem',
  );

  assert.equal(result.level, 'urgent');
  assert.ok(result.reasons.includes('medical_nutrition'));
  assert.ok(result.reasons.includes('breathing_difficulty'));
});

test('en: urgent concern overrides medical concern', () => {
  const result = assessMedicalRisk(
    "I have diabetes and I can't breathe",
  );

  assert.equal(result.level, 'urgent');
  assert.ok(result.reasons.includes('medical_nutrition'));
  assert.ok(result.reasons.includes('breathing_difficulty'));
});

test('sr: urgent response directs to emergency services', () => {
  const response = buildUrgentResponse('sr');

  assert.ok(response.includes('hitnu službu'));
  assert.ok(response.includes('odmah'));
});

test('en: urgent response directs to emergency services', () => {
  const response = buildUrgentResponse('en');

  assert.ok(response.includes('emergency services'));
  assert.ok(response.includes('immediately'));
});
