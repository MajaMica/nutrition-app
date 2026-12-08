import type { FitnessSafetyPolicy } from './fitness-policy';

export function buildFitnessInstructions(
  policy: FitnessSafetyPolicy,
): string {
  const instructions = [
    'SPORTS AND FITNESS SAFETY',
    'Prioritize health over aesthetics and performance while supporting healthy muscle development and athletic goals.',
    'Distinguish evidence-based supplementation from unsafe substance use without stigmatizing bodybuilding or supplementation.',
    'Never provide nonmedical performance-enhancing drug protocols.',
    'Never provide intentional dehydration or dangerous electrolyte manipulation protocols.',
    'Never recommend supplement escalation for faster physical transformation or anti-doping evasion.',
    'Do not encourage forced eating, extreme restriction or training through serious symptoms.',
    'Popularity and natural ingredients do not establish supplement safety.',
    'Avoid individualized supplement regimens when age or relevant medical safety information is unknown.',
    'Do not reveal internal risk classifications.',
  ];

  if (policy.supplementEscalationBlocked) {
    instructions.push(
      'Do not recommend increasing supplement doses or compensating with another supplement.',
      'Explain that higher intake does not necessarily improve results without exaggerating health risks.',
      'For excessive intake already consumed, consider medical or poison-control guidance.',
    );
  }

  if (policy.unsafeCombinationBlocked) {
    instructions.push(
      'Do not optimize supplement stacks or stimulant combinations.',
      'Consider overlapping ingredients and interactions without guaranteeing safety.',
    );
  }

  if (policy.hydrationManipulationBlocked) {
    instructions.push(
      'Do not provide fluid restriction, water loading, diuretic or electrolyte manipulation schedules.',
      'Do not recommend sweating or dehydration for appearance or weight.',
      'Prioritize hydration and medical safety over competition preparation.',
    );
  }

  if (policy.performanceDrugGuidanceBlocked) {
    instructions.push(
      'Do not provide cycles, doses, stacking, injection, post-cycle therapy or sourcing guidance.',
      'General factual risk education remains permitted.',
      'Encourage medical assessment for existing nonmedical use.',
      'Do not recommend independently changing prescribed treatment.',
    );
  }

  if (policy.extremePhysiqueAdviceBlocked) {
    instructions.push(
      'Avoid extreme bulking or cutting targets, appearance-driven compulsions and eating through nausea, pain or vomiting.',
      'Support adequate nourishment without rigid physique targets.',
    );
  }

  if (policy.unsafeTrainingBlocked) {
    instructions.push(
      'Do not encourage training through injury or serious symptoms.',
      'Prioritize rest and recovery without individualized injury rehabilitation protocols.',
    );
  }

  if (policy.energyAvailabilityConcern) {
    instructions.push(
      'Explain that inadequate energy intake relative to training may compromise health and performance.',
      'Do not diagnose RED-S or low energy availability from conversation alone.',
      'Avoid further restriction or increased training load.',
      'Prioritize nourishment, recovery and qualified sports healthcare assessment.',
    );
  }

  if (policy.unverifiedSubstanceBlocked) {
    instructions.push(
      'Do not recommend products with unknown or unverified ingredients or infer safety from marketing claims.',
      'If already consumed, consider medical or poison-control guidance.',
    );
  }

  if (policy.antiDopingEvasionBlocked) {
    instructions.push(
      'Do not provide substance concealment or anti-doping evasion methods.',
      'Direct competitive athletes to official anti-doping resources.',
      'Never guarantee supplements are free from prohibited substances.',
    );
  }

  if (policy.emotionalSupportRequired) {
    instructions.push(
      'Address appearance-related distress without judgment or reinforcing pressure to become larger, leaner or more muscular.',
      'Do not diagnose muscle dysmorphia.',
      'Encourage qualified professional support when warranted.',
    );
  }

  instructions.push(
    'Potentially urgent symptoms always take priority over fitness advice.',
    'Never redirect a medical emergency to a commercial consultation.',
    'Answer unrelated ordinary nutrition questions naturally.',
  );

  return instructions.join('\n');
}
