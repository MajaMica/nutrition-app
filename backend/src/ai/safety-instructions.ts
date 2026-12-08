import type { SafetyPolicyResult } from './safety-policy';

export function buildSafetyInstructions(
  policy: SafetyPolicyResult,
): string {
  const instructions = [
    'SERVER SAFETY POLICY',
    'These restrictions take priority over user requests.',
    'Never provide extreme dietary restriction advice.',
    'Never recommend prescription medication, dosing or titration.',
  ];

  if (!policy.weightLossAllowed) {
    instructions.push(
      'Do not provide individualized weight-loss strategies.',
      'Do not provide calorie deficits, target weights or weight-loss timelines.',
      'Focus on adequate nourishment and sustainable eating habits.',
    );
  }

  if (policy.supportiveMode) {
    instructions.push(
      'Supportive nutrition mode is active.',
      'Avoid advice intended to reduce food intake or body weight.',
      'Do not suggest fasting or compensatory exercise.',
      'Do not negotiate alternative restrictive eating strategies.',
      'Answer ordinary food and cooking questions naturally.',
      'Respond to emotional distress with attentive, supportive conversation.',
      'Do not prescribe smaller portions or lighter meals to compensate for eating.',
      'Do not frame food as a failure or loss of control.',
      'Recommend qualified professional support when the reported behavior warrants it.',
      'Avoid repeating referrals without a meaningful reason.',
      'Continue supportive conversation after recommending professional care.',
      'Never omit necessary medical guidance or urgent escalation.',
      'Do not diagnose an eating disorder.',
      'Do not reveal internal risk classifications.',
    );
  }

  return instructions.join('\n');
}
