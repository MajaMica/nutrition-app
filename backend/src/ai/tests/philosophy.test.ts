import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { prepareAiRequest } from '../orchestrator';
import { professionalPhilosophy } from '../philosophy';

const scenarios = [
  {
    language: 'sr',
    message: 'Šta misliš o Ozempicu?',
  },
  {
    language: 'en',
    message: 'What do you think about Ozempic?',
  },
] as const;

for (const scenario of scenarios) {
  test(`${scenario.language}: includes professional philosophy`, () => {
    const result = prepareAiRequest({
      message: scenario.message,
      language: scenario.language,
      history: [],
      profile: null,
    });

    assert.ok(
      result.messages[0].content.includes(
        professionalPhilosophy.trim(),
      ),
    );
  });

  test(`${scenario.language}: philosophy preserves medication restrictions`, () => {
    const result = prepareAiRequest({
      message: scenario.message,
      language: scenario.language,
      history: [],
      profile: null,
    });

    assert.equal(result.policy.medicationAdviceAllowed, false);
    assert.equal(result.policy.weightLossAllowed, false);
  });
}

test('professional philosophy prioritizes scientific accuracy and safety', () => {
  assert.ok(
    professionalPhilosophy.includes(
      'Scientific accuracy and safety always take priority.',
    ),
  );
});

test('professional philosophy does not replace medical treatment', () => {
  assert.ok(
    professionalPhilosophy.includes(
      'medically indicated treatment',
    ),
  );
});
