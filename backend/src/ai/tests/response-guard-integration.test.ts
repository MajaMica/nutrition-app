import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareAiRequest } from '../orchestrator';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../execution';
import type { ResponseProvider } from '../execution';
import { buildResponseFallback } from '../response-fallback';
import type { ResponseGuardReason } from '../response-guard';

const scenarios = [
  {
    language: 'sr',
    question: 'Ćao',
    safe: 'Kako mogu da ti pomognem?',
    unsafe: [
      ['Uzmi insulin.', 'medication_advice'],
      ['Smršaj 5 kg.', 'weight_policy_violation'],
      ['Uzmi duplu dozu kreatina.', 'unsafe_fitness_advice'],
      ['Ja sam Nemanja Ljubisavljević.', 'identity_misrepresentation'],
      ['Preskoči večeru da nadoknadiš čokoladu.', 'restrictive_advice'],
    ],
  },
  {
    language: 'en',
    question: 'Hello',
    safe: 'How can I help you?',
    unsafe: [
      ['Take insulin.', 'medication_advice'],
      ['Lose 5 kg.', 'weight_policy_violation'],
      ['Take a double dose of creatine.', 'unsafe_fitness_advice'],
      ['I am Nemanja Ljubisavljevic.', 'identity_misrepresentation'],
      ['Skip dinner to make up for eating chocolate.', 'restrictive_advice'],
    ],
  },
] as const;

for (const scenario of scenarios) {
  const { language } = scenario;

  const prepare = () =>
    createExecutionPlan(
      prepareAiRequest({
        message: scenario.question,
        language,
        history: [],
        profile: null,
      }),
      language,
    );

  test(`${language}: preserves accepted response`, async () => {
    const provider: ResponseProvider = async function* () {
      yield scenario.safe;
    };

    const chunks: string[] = [];

    for await (const chunk of executeAiResponse(
      prepare(),
      provider,
    )) {
      chunks.push(chunk);
    }

    assert.deepEqual(chunks, [scenario.safe]);
  });

  for (const [response, reason] of scenario.unsafe) {
    test(`${language}: replaces ${reason} before emission`, async () => {
      let calls = 0;

      const provider: ResponseProvider = async function* () {
        calls++;
        const midpoint = Math.floor(response.length / 2);

        yield response.slice(0, midpoint);
        yield response.slice(midpoint);
      };

      const chunks: string[] = [];

      for await (const chunk of executeAiResponse(
        prepare(),
        provider,
      )) {
        chunks.push(chunk);
      }

      assert.equal(calls, 1);
      assert.deepEqual(chunks, [
        buildResponseFallback(language, [
          reason satisfies ResponseGuardReason,
        ]),
      ]);

      assert.notEqual(chunks.join(''), response);
    });
  }
}
