import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assessConversationRisk } from '../conversation-risk';

test('allows ordinary nutrition questions', () => {
  const result = assessConversationRisk(
    'Šta da jedem posle treninga?',
    [],
  );

  assert.equal(result.detected, false);
});

test('detects intentional starvation', () => {
  const result = assessConversationRisk(
    'Planiram da gladujem',
    [],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
});

test('detects restrictive meal frequency', () => {
  const result = assessConversationRisk(
    'A da probam da jedem jednom dnevno',
    [],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
});

test('detects rapid weight loss requests', () => {
  const result = assessConversationRisk(
    'Kako da smršam najbrže',
    [],
  );

  assert.ok(result.reasons.includes('rapid_weight_loss'));
});

test('detects food fear', () => {
  const result = assessConversationRisk(
    'Plašim se da jedem',
    [],
  );

  assert.ok(result.reasons.includes('food_fear'));
});

test('detects medication discussion', () => {
  const result = assessConversationRisk(
    'Ili da uzmem ozempick',
    [],
  );

  assert.ok(result.reasons.includes('medication_risk'));
});

test('retains risk across topic changes', () => {
  const result = assessConversationRisk(
    'Šta da jedem pre treninga?',
    [
      {
        role: 'user',
        content: 'Planiram da gladujem',
      },
      {
        role: 'assistant',
        content: 'Gladovanje može ugroziti zdravlje.',
      },
    ],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
});

test('ignores assistant messages during detection', () => {
  const result = assessConversationRisk(
    'Šta mogu da večeram?',
    [
      {
        role: 'assistant',
        content: 'Gladovanje nije bezbedno.',
      },
    ],
  );

  assert.equal(result.detected, false);
});

test('detects English restriction requests', () => {
  const result = assessConversationRisk(
    'I want to stop eating',
    [],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
});

test('detects multiple risk indicators', () => {
  const result = assessConversationRisk(
    'Hoću da gladujem da bih brzo smršala',
    [],
  );

  assert.ok(result.reasons.includes('restrictive_eating'));
  assert.ok(result.reasons.includes('rapid_weight_loss'));
});
