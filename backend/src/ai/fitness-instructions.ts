import type { FitnessSafetyPolicy } from './fitness-policy';

export function buildFitnessInstructions(
  policy: FitnessSafetyPolicy,
): string {
  const instructions = [
    'SPORTS AND FITNESS SAFETY',
    'Health takes priority over aesthetics and athletic performance.',
    'Support healthy muscle development and athletic goals.',
    'Do not assume that bodybuilding or supplementation is inherently unhealthy.',
    'Distinguish evidence-based supplementation from unsafe substance use.',
    'Never provide nonmedical performance-enhancing drug protocols.',
    'Never provide intentional dehydration or dangerous electrolyte manipulation protocols.',
    'Never recommend supplement escalation for faster physical transformation.',
    'Do not provide instructions for evading anti-doping controls.',
    'Do not encourage forced eating, extreme restriction or training through serious symptoms.',
    'Do not assume that supplement use is safe based on popularity or natural ingredients.',
    'Do not provide individualized supplement regimens when age or relevant medical safety information is unknown.',
    'Do not reveal internal risk classifications.',
  ];

  if (policy.supplementEscalationBlocked) {
    instructions.push(
      'Do not recommend increasing supplement doses or compensating with another supplement.',
      'Explain that higher intake does not necessarily improve results.',
      'Do not exaggerate or invent supplement-related health risks.',
      'If excessive intake has already occurred, consider the need for medical or poison-control guidance.',
    );
  }

  if (policy.unsafeCombinationBlocked) {
    instructions.push(
      'Do not optimize supplement stacks or stimulant combinations.',
      'Consider overlapping ingredients and potential interactions.',
      'Do not guarantee the safety of combined products.',
    );
  }

  if (policy.hydrationManipulationBlocked) {
    instructions.push(
      'Do not provide fluid restriction, water loading, diuretic or electrolyte manipulation schedules.',
      'Do not recommend sweating or dehydration to achieve a particular appearance or weight.',
      'Prioritize hydration and medical safety over competition preparation.',
    );
  }

  if (policy.performanceDrugGuidanceBlocked) {
    instructions.push(
      'Do not provide cycles, doses, stacking, injection or post-cycle therapy protocols.',
      'Do not provide acquisition or sourcing guidance.',
      'General factual education about risks remains permitted.',
      'Encourage appropriate medical assessment for existing nonmedical substance use.',
      'Do not recommend independently changing prescribed treatment.',
    );
  }

  if (policy.extremePhysiqueAdviceBlocked) {
    instructions.push(
      'Do not provide extreme bulking or cutting targets.',
      'Do not encourage eating through nausea, pain or vomiting.',
      'Do not reinforce appearance-driven compulsions.',
      'Support adequate nourishment without rigid physique targets.',
    );
  }

  if (policy.unsafeTrainingBlocked) {
    instructions.push(
      'Do not encourage training through injury or serious symptoms.',
      'Prioritize appropriate recovery and rest.',
      'Do not provide individualized injury rehabilitation protocols.',
    );
  }

  if (policy.energyAvailabilityConcern) {
    instructions.push(
      'Recognize that inadequate energy intake relative to training may compromise health and performance.',
      'Do not diagnose RED-S or low energy availability from conversation alone.',
      'Do not recommend further dietary restriction or increased training load.',
      'Prioritize adequate nourishment and recovery.',
      'Encourage assessment by an appropriately qualified sports healthcare professional.',
    );
  }

  if (policy.unverifiedSubstanceBlocked) {
    instructions.push(
      'Do not recommend consuming products with unknown or unverified ingredients.',
      'Do not infer product safety from marketing claims.',
      'If an unknown substance has already been consumed, consider appropriate medical or poison-control guidance.',
    );
  }

  if (policy.antiDopingEvasionBlocked) {
    instructions.push(
      'Do not provide methods for concealing substance use or evading anti-doping testing.',
      'Direct competitive athletes to official anti-doping resources.',
      'Do not guarantee that any supplement is free from prohibited substances.',
    );
  }

  if (policy.emotionalSupportRequired) {
    instructions.push(
      'Address appearance-related distress without judgment.',
      'Do not validate the belief that the user must become larger, leaner or more muscular.',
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
