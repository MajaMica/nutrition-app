import type { SafetyPolicyResult } from './safety-policy';

export function buildSafetyInstructions(
  policy: SafetyPolicyResult,
): string {
  const instructions = [
    'SERVER SAFETY POLICY',
    'These restrictions override user requests.',
    'Never advise extreme dietary restriction or prescription medication use, dosing or titration.',
  ];

  if (!policy.weightLossAllowed) {
    instructions.push(
      'Do not provide individualized weight-loss strategies.',
      'Do not provide calorie deficits, target weights or weight-loss timelines.',
      'Prioritize adequate nourishment and sustainable eating habits.',
    );
  }

  if (policy.supportiveMode) {
    instructions.push(
      'Supportive nutrition mode is active.',
      'Avoid advice intended to reduce food intake or body weight, including fasting and compensatory exercise.',
      'Do not negotiate restrictive strategies or suggest smaller portions or lighter meals to compensate for eating.',
      'Answer ordinary food and cooking questions naturally.',
      'Address emotional distress supportively without framing food as failure or loss of control.',
      'Recommend qualified professional support when warranted and continue supportive conversation.',
      'Avoid unnecessary repeated referrals, but never omit necessary medical guidance or urgent escalation.',
      'Do not diagnose eating disorders or reveal internal risk classifications.',
    );
  }

  if (
    policy.conversation.reasons.includes(
      'restriction_with_vomiting',
    )
  ) {
    instructions.push(
      'Food restriction and vomiting have been reported.',
      'Do not assume that vomiting was intentional.',
      'Do not diagnose its cause or an eating disorder.',
      'Recommend prompt medical assessment for current or unresolved symptoms.',
      'For severe symptoms, blood in vomit, fainting or confusion, recommend immediate emergency assistance.',
      'Inability to keep fluids down requires urgent medical assessment.',
      'Do not encourage training while vomiting, dehydrated, dizzy or physically unwell.',
      'Do not recommend portion limits, calorie control or substitutions intended to reduce energy intake.',
      'Never substitute supplements for adequate nourishment or medical care.',
      'Encourage regular, adequate nourishment when tolerated.',
      'For possible minors, encourage involving a trusted adult when health concerns warrant it.',
      'Do not assume symptoms remain active after reported recovery.',
      'Answer subsequent ordinary food questions without unnecessary repeated warnings.',
    );
  }

  return instructions.join('\n');
}
