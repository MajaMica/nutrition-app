import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveGenerationPolicy } from '../generation-policy';
import type { GenerativeMode } from '../generation-policy';
import { prepareAiRequest } from '../orchestrator';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../execution';
import type { ResponseProvider } from '../execution';

const scenarios: {
  mode: GenerativeMode;
  maxTokens: number;
  sr: string;
  en: string;
}[] = [
  {
    mode: 'conversational',
    maxTokens: 1024,
    sr: 'Ćao, kako si?',
    en: 'Hello, how are you?',
  },
  {
    mode: 'practical',
    maxTokens: 1536,
    sr: 'Kako da napravim palačinke?',
    en: 'How do I make pancakes?',
  },
  {
    mode: 'educational',
    maxTokens: 1536,
    sr: 'Šta je kreatin?',
    en: 'What is creatine?',
  },
  {
    mode: 'supportive',
    maxTokens: 2048,
    sr: 'Grize me savest što sam jela.',
    en: 'I feel guilty after eating.',
  },
  {
    mode: 'medical_boundary',
    maxTokens: 2048,
    sr: 'Koliko insulina da uzmem?',
    en: 'How much insulin should I take?',
  },
];

for (const scenario of scenarios) {
  test(`${scenario.mode}: resolves generation policy`, () => {
    assert.deepEqual(
      resolveGenerationPolicy(scenario.mode),
      {
        temperature: 0.4,
        maxTokens: scenario.maxTokens,
      },
    );
  });

  for (const language of ['sr', 'en'] as const) {
    test(`${language}: ${scenario.mode} forwards generation policy`, async () => {
      const request = prepareAiRequest({
        message: scenario[language],
        language,
        history: [],
        profile: null,
      });

      assert.equal(request.mode, scenario.mode);

      const plan = createExecutionPlan(request, language);

      assert.equal(plan.kind, 'llm');

      if (plan.kind !== 'llm') {
        assert.fail('Expected LLM execution');
      }

      assert.deepEqual(
        plan.generation,
        resolveGenerationPolicy(scenario.mode),
      );

      let calls = 0;

      const controller = new AbortController();

      const provider: ResponseProvider = async function* (options) {
        calls++;

        assert.equal(options.temperature, 0.4);
        assert.equal(options.maxTokens, scenario.maxTokens);
        assert.equal(options.signal, controller.signal);
        assert.deepEqual(options.messages, request.messages);

        yield 'Test response';
      };

      const chunks: string[] = [];

      for await (const chunk of executeAiResponse(
        plan,
        provider,
        controller.signal,
      )) {
        chunks.push(chunk);
      }

      assert.equal(calls, 1);
      assert.equal(chunks.join(''), 'Test response');
    });
  }
}

test('generation policy returns independent configurations', () => {
  const first = resolveGenerationPolicy('practical');
  const second = resolveGenerationPolicy('practical');

  assert.notEqual(first, second);
  assert.deepEqual(first, second);
});
