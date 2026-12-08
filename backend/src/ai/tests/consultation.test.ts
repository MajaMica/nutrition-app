import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { verifiedContact } from '../contact';
import { buildConsultationResponse } from '../consultation-response';
import { prepareAiRequest } from '../orchestrator';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../execution';
import type { ResponseProvider } from '../execution';

test('uses verified WhatsApp contact', () => {
  assert.equal(
    verifiedContact.whatsappUrl,
    'https://wa.me/971553790163',
  );

  assert.equal(
    verifiedContact.phone.replace(/\D/g, ''),
    '971553790163',
  );
});

const scenarios = [
  {
    language: 'sr',
    consultation: 'Kako mogu da zakažem konsultacije sa Nemanjom?',
    urgent: 'Ne mogu da dišem, želim da zakažem konsultacije',
    medical: 'Koliko insulina da uzmem i kako da zakažem konsultacije?',
    ordinary: 'Kako da napravim palačinke?',
    expected: 'Za individualne konsultacije',
  },
  {
    language: 'en',
    consultation: 'How can I book a consultation with Nemanja?',
    urgent: "I can't breathe and I want to book a consultation",
    medical: 'How much insulin should I take and can I book a consultation?',
    ordinary: 'How do I make pancakes?',
    expected: 'For individual consultations',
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

  test(`${language}: localized consultation response`, () => {
    const response = buildConsultationResponse(language);

    assert.ok(response.startsWith(scenario.expected));
    assert.ok(response.includes(verifiedContact.whatsappUrl));
  });

  test(`${language}: consultation creates deterministic plan`, () => {
    const request = prepare(scenario.consultation);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'consultation');

    assert.deepEqual(plan, {
      kind: 'deterministic',
      response: buildConsultationResponse(language),
    });
  });

  test(`${language}: consultation never calls provider`, async () => {
    let calls = 0;

    const provider: ResponseProvider = () => {
      calls++;
      throw new Error('Unexpected provider call');
    };

    const plan = createExecutionPlan(
      prepare(scenario.consultation),
      language,
    );

    let response = '';

    for await (const chunk of executeAiResponse(plan, provider)) {
      response += chunk;
    }

    assert.equal(calls, 0);
    assert.equal(response, buildConsultationResponse(language));
  });

  test(`${language}: urgent safety overrides consultation`, () => {
    const request = prepare(scenario.urgent);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'urgent_safety');
    assert.equal(plan.kind, 'deterministic');

    if (plan.kind === 'deterministic') {
      assert.ok(!plan.response.includes(verifiedContact.whatsappUrl));
    }
  });

  test(`${language}: medical boundary overrides consultation`, () => {
    const request = prepare(scenario.medical);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'medical_boundary');
    assert.equal(plan.kind, 'llm');
  });

  test(`${language}: ordinary requests remain generative`, () => {
    const request = prepare(scenario.ordinary);
    const plan = createExecutionPlan(request, language);

    assert.equal(request.mode, 'practical');
    assert.equal(plan.kind, 'llm');
  });

  test(`${language}: consultation does not forward private messages`, () => {
    const request = prepare(
      `${scenario.consultation} Private information 123`,
    );

    const plan = createExecutionPlan(request, language);

    assert.equal(plan.kind, 'deterministic');

    if (plan.kind === 'deterministic') {
      assert.ok(!plan.response.includes('Private information 123'));
      assert.ok(!plan.response.includes('?text='));
    }
  });
}
