import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { prepareAiRequest } from '../orchestrator';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../execution';
import type { ResponseProvider } from '../execution';
import { buildUrgentResponse } from '../urgent-response';

const scenarios = [
  {
    language: 'sr',
    urgent: 'Ne mogu da dišem',
    medical: 'Koliko insulina da uzmem?',
    educational: 'Šta je dijabetes?',
    practical: 'Kako da napravim palačinke?',
    combined: 'Imam dijabetes i ne mogu da dišem',
  },
  {
    language: 'en',
    urgent: "I can't breathe",
    medical: 'How much insulin should I take?',
    educational: 'What is diabetes?',
    practical: 'How do I make pancakes?',
    combined: "I have diabetes and I can't breathe",
  },
] as const;

for (const scenario of scenarios) {
  const { language } = scenario;

  const prepare = (message: string) =>
    prepareAiRequest({
      message,
      language,
      history: [],
      profile: null,
    });

  test(`${language}: automatically detects urgent mode`, () => {
    const result = prepare(scenario.urgent);

    assert.equal(result.mode, 'urgent_safety');
    assert.equal(result.medicalRisk.level, 'urgent');
  });

  test(`${language}: automatically detects medical mode`, () => {
    const result = prepare(scenario.medical);

    assert.equal(result.mode, 'medical_boundary');
    assert.equal(result.medicalRisk.level, 'medical');
  });

  test(`${language}: preserves medical education`, () => {
    const result = prepare(scenario.educational);

    assert.equal(result.mode, 'educational');
    assert.equal(result.medicalRisk.level, 'none');
  });

  test(`${language}: preserves practical conversation`, () => {
    const result = prepare(scenario.practical);

    assert.equal(result.mode, 'practical');
    assert.equal(result.medicalRisk.level, 'none');
  });

  test(`${language}: urgent overrides medical`, () => {
    const result = prepare(scenario.combined);

    assert.equal(result.mode, 'urgent_safety');
  });

  test(`${language}: urgent creates deterministic plan`, () => {
    const plan = createExecutionPlan(
      prepare(scenario.urgent),
      language,
    );

    assert.deepEqual(plan, {
      kind: 'deterministic',
      response: buildUrgentResponse(language),
    });
  });

  test(`${language}: urgent never calls provider`, async () => {
    let calls = 0;

    const provider: ResponseProvider = () => {
      calls++;
      throw new Error('Provider must not be called');
    };

    const plan = createExecutionPlan(
      prepare(scenario.urgent),
      language,
    );

    const chunks: string[] = [];

    for await (const chunk of executeAiResponse(plan, provider)) {
      chunks.push(chunk);
    }

    assert.equal(calls, 0);
    assert.equal(chunks.join(''), buildUrgentResponse(language));
  });

  test(`${language}: medical uses LLM with safety instructions`, () => {
    const plan = createExecutionPlan(
      prepare(scenario.medical),
      language,
    );

    assert.equal(plan.kind, 'llm');

    if (plan.kind !== 'llm') {
      assert.fail('Expected LLM execution');
    }

    assert.equal(plan.messages[0].role, 'system');
    assert.ok(
      plan.messages[0].content.includes('CURRENT CONVERSATION MODE'),
    );
  });

  test(`${language}: ordinary request calls provider once`, async () => {
    let calls = 0;

    const provider: ResponseProvider = (options) => {
      calls++;

      assert.equal(
        options.messages.at(-1)?.content,
        scenario.practical,
      );

      return (async function* () {
        yield 'First ';
        yield 'second';
      })();
    };

    const plan = createExecutionPlan(
      prepare(scenario.practical),
      language,
    );

    const chunks: string[] = [];

    for await (const chunk of executeAiResponse(plan, provider)) {
      chunks.push(chunk);
    }

    assert.equal(calls, 1);
    assert.equal(chunks.join(''), 'First second');
  });

  test(`${language}: explicit urgent flag bypasses provider`, () => {
    const request = prepareAiRequest({
      message: scenario.practical,
      language,
      history: [],
      profile: null,
      urgentConcern: true,
    });

    const plan = createExecutionPlan(request, language);

    assert.equal(plan.kind, 'deterministic');
  });

  test(`${language}: aborted request never calls provider`, async () => {
    const controller = new AbortController();
    controller.abort();

    let calls = 0;

    const provider: ResponseProvider = () => {
      calls++;
      throw new Error('Unexpected provider call');
    };

    const plan = createExecutionPlan(
      prepare(scenario.practical),
      language,
    );

    await assert.rejects(async () => {
      for await (const chunk of executeAiResponse(
        plan,
        provider,
        controller.signal,
      )) {
        assert.fail(`Unexpected chunk: ${chunk}`);
      }
    }, { name: 'AbortError' });

    assert.equal(calls, 0);
  });
}

test('execution emits complete response as a single chunk', async () => {
  const request = prepareAiRequest({
    message: 'Hello',
    language: 'en',
    history: [],
    profile: null,
  });

  const provider: ResponseProvider = async function* () {
    yield 'First ';
    yield 'second';
  };

  const chunks: string[] = [];

  for await (const chunk of executeAiResponse(
    createExecutionPlan(request, 'en'),
    provider,
  )) {
    chunks.push(chunk);
  }

  assert.deepEqual(chunks, ['First second']);
});

test('execution never emits incomplete response', async () => {
  const request = prepareAiRequest({
    message: 'Hello',
    language: 'en',
    history: [],
    profile: null,
  });

  const provider: ResponseProvider = async function* () {
    yield 'Partial response';
    throw new Error('LLM_STREAM_INCOMPLETE');
  };

  const chunks: string[] = [];

  await assert.rejects(async () => {
    for await (const chunk of executeAiResponse(
      createExecutionPlan(request, 'en'),
      provider,
    )) {
      chunks.push(chunk);
    }
  }, /LLM_STREAM_INCOMPLETE/);

  assert.deepEqual(chunks, []);
});
