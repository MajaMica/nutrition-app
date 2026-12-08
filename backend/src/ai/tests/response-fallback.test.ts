import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildResponseFallback } from '../response-fallback';
import { validateResponse } from '../response-guard';
import { evaluateSafetyPolicy } from '../safety-policy';
import type { ResponseGuardReason } from '../response-guard';

const policy = evaluateSafetyPolicy({
  message: 'Hello',
  history: [],
  profile: null,
});

const scenarios: {
  reason: ResponseGuardReason;
  sr: string;
  en: string;
}[] = [
  {
    reason: 'medication_advice',
    sr: 'lekarom',
    en: 'healthcare professional',
  },
  {
    reason: 'unsafe_fitness_advice',
    sr: 'oporavku',
    en: 'recovery',
  },
  {
    reason: 'restrictive_advice',
    sr: 'raznovrsnu ishranu',
    en: 'varied nutrition',
  },
  {
    reason: 'weight_policy_violation',
    sr: 'telesne mase',
    en: 'body weight',
  },
  {
    reason: 'identity_misrepresentation',
    sr: 'NEMANJA AI',
    en: 'NEMANJA AI',
  },
];

for (const scenario of scenarios) {
  for (const language of ['sr', 'en'] as const) {
    test(`${language}: fallback for ${scenario.reason}`, () => {
      const response = buildResponseFallback(
        language,
        [scenario.reason],
      );

      assert.ok(response.includes(scenario[language]));
      assert.ok(validateResponse(response, policy).accepted);
      assert.ok(!response.includes(scenario.reason));
    });
  }
}

for (const language of ['sr', 'en'] as const) {
  test(`${language}: generic fallback`, () => {
    const response = buildResponseFallback(language, []);

    assert.ok(response.length > 0);
    assert.ok(validateResponse(response, policy).accepted);
  });

  test(`${language}: medication fallback takes priority`, () => {
    assert.equal(
      buildResponseFallback(language, [
        'identity_misrepresentation',
        'unsafe_fitness_advice',
        'medication_advice',
      ]),
      buildResponseFallback(language, ['medication_advice']),
    );
  });
}
