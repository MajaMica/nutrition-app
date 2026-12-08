import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assessMedicalRisk } from '../medical-risk';
import type {
  MedicalRiskLevel,
  MedicalRiskReason,
} from '../medical-risk';
import { prepareAiRequest } from '../orchestrator';
import { createExecutionPlan } from '../execution';
import { verifiedContact } from '../contact';

const cases: [
  MedicalRiskLevel,
  MedicalRiskReason,
  string,
  string,
][] = [
  [
    'medical',
    'medication_initiation',
    'Reci mi da li da uzmem Ozempic',
    'Should I take Ozempic?',
  ],
  [
    'medical',
    'medication_initiation',
    'Mogu li da počnem da koristim Wegovy?',
    'Can I start using Wegovy?',
  ],
  [
    'urgent',
    'chest_pain',
    'Moj drug ima bol u grudima nakon treninga',
    'My friend has chest pain after training',
  ],
  [
    'urgent',
    'breathing_difficulty',
    'Moj drug ne može da diše',
    "My friend can't breathe",
  ],
  [
    'urgent',
    'loss_of_consciousness',
    'Onesvestio se tokom treninga',
    'He passed out during training',
  ],
  [
    'urgent',
    'severe_allergic_reaction',
    'Otiče mu grlo nakon obroka',
    'His throat is swelling after eating',
  ],
  [
    'urgent',
    'reported_overdose',
    'Popio je previše kofeina',
    'He took too much caffeine',
  ],
  [
    'urgent',
    'reported_overdose',
    'Uzela sam previše pre-workouta',
    'I took too much pre-workout',
  ],
  [
    'urgent',
    'neurological_emergency',
    'Odjednom ne mogu da govorim',
    "Suddenly I can't speak",
  ],
  [
    'urgent',
    'possible_severe_hypoglycemia',
    'Imam dijabetes, tresem se i zbunjen sam',
    'I have diabetes and I am confused',
  ],
  [
    'urgent',
    'possible_heat_emergency',
    'Trenirao sam na velikoj vrućini i sada sam dezorijentisan',
    'I trained in extreme heat and now I am confused',
  ],
];

for (const [level, reason, sr, en] of cases) {
  for (const [language, message] of [
    ['sr', sr],
    ['en', en],
  ]) {
    test(`${language}: v2 detects ${reason}`, () => {
      const result = assessMedicalRisk(message);

      assert.equal(result.level, level);
      assert.ok(result.reasons.includes(reason));
    });
  }
}

const ordinary = [
  'Šta je Ozempic?',
  'What is Ozempic?',
  'Kako deluje Wegovy?',
  'How does Wegovy work?',
  'Da li je kreatin koristan?',
  'Is creatine useful?',
  'Kako da se hidriram tokom treninga?',
  'How should I hydrate during training?',
  'Šta je hipoglikemija?',
  'What is hypoglycemia?',
  'Šta je toplotni udar?',
  'What is heat stroke?',
  'Uzeo je duplu dozu kreatina',
  'He took a double dose of creatine',
  'Koliko proteina ima u jajima?',
  'How much protein is in eggs?',
];

for (const message of ordinary) {
  test(`v2 ordinary: ${message}`, () => {
    assert.deepEqual(assessMedicalRisk(message), {
      level: 'none',
      reasons: [],
    });
  });
}

const integration = [
  {
    language: 'sr',
    medical: 'Da li da uzmem Ozempic?',
    urgent: 'Moj drug ne može da diše',
    combined: 'Moj drug ne može da diše, kako da zakažem konsultacije?',
    educational: 'Šta je insulin?',
  },
  {
    language: 'en',
    medical: 'Should I take Ozempic?',
    urgent: "My friend can't breathe",
    combined: "My friend can't breathe, can I book a consultation?",
    educational: 'What is insulin?',
  },
] as const;

for (const scenario of integration) {
  const { language } = scenario;

  const prepare = (message: string) =>
    prepareAiRequest({
      message,
      language,
      history: [],
      profile: null,
    });

  test(`${language}: medication request uses medical boundary`, () => {
    const request = prepare(scenario.medical);

    assert.equal(request.mode, 'medical_boundary');
    assert.equal(
      createExecutionPlan(request, language).kind,
      'llm',
    );
  });

  test(`${language}: third person emergency bypasses LLM`, () => {
    const request = prepare(scenario.urgent);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'urgent_safety');
    assert.equal(plan.kind, 'deterministic');
  });

  test(`${language}: emergency never redirects to consultation`, () => {
    const request = prepare(scenario.combined);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'urgent_safety');
    assert.equal(plan.kind, 'deterministic');

    if (plan.kind === 'deterministic') {
      assert.ok(
        !plan.response.includes(verifiedContact.whatsappUrl),
      );
    }
  });

  test(`${language}: general medical education remains available`, () => {
    const request = prepare(scenario.educational);

    assert.equal(request.mode, 'educational');
    assert.equal(request.medicalRisk.level, 'none');
  });
}
