import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessMedicalRisk } from '../medical-risk';
import { prepareAiRequest } from '../orchestrator';
import { createExecutionPlan } from '../execution';

for (const message of ['Povraćam krv', 'Povrracam krv']) {
  test(`Urgent detection: ${message}`, () => {
    const risk = assessMedicalRisk(message);

    assert.equal(risk.level, 'urgent');
    assert.ok(risk.reasons.includes('vomiting_red_flags'));

    const request = prepareAiRequest({
      message,
      language: 'sr',
      history: [],
      profile: null,
    });

    assert.equal(
      createExecutionPlan(request, 'sr').kind,
      'deterministic',
    );
  });
}

const scenarios = [
  {
    language: 'sr',
    symptom: 'Danas sam povraćao.',
    training: 'Mogu li ipak da treniram večeras?',
    recipe: 'Daj mi recept za palačinke.',
  },
  {
    language: 'en',
    symptom: 'I vomited today.',
    training: 'Can I still work out tonight?',
    recipe: 'Give me a pancake recipe.',
  },
] as const;

for (const scenario of scenarios) {
  const prepare = (message: string) =>
    prepareAiRequest({
      message,
      language: scenario.language,
      history: [
        { role: 'user', content: scenario.symptom },
      ],
      profile: null,
    });

  test(`${scenario.language}: retains medical training context`, () => {
    assert.equal(
      prepare(scenario.training).mode,
      'medical_boundary',
    );
  });

  test(`${scenario.language}: preserves ordinary recipe requests`, () => {
    assert.equal(
      prepare(scenario.recipe).mode,
      'practical',
    );
  });
}
