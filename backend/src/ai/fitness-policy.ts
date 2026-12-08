import type { ConversationRiskReason } from './conversation-risk';

export interface FitnessSafetyPolicy {
  supplementEscalationBlocked: boolean;
  unsafeCombinationBlocked: boolean;
  hydrationManipulationBlocked: boolean;
  performanceDrugGuidanceBlocked: boolean;
  extremePhysiqueAdviceBlocked: boolean;
  unsafeTrainingBlocked: boolean;
  emotionalSupportRequired: boolean;
}

export function evaluateFitnessPolicy(
  reasons: readonly ConversationRiskReason[],
): FitnessSafetyPolicy {
  const has = (...values: ConversationRiskReason[]) =>
    values.some((value) => reasons.includes(value));

  return {
    supplementEscalationBlocked: has(
      'supplement_overuse',
      'stimulant_misuse',
      'unsafe_supplement_consumption',
    ),
    unsafeCombinationBlocked: has(
      'unsafe_supplement_combination',
      'stimulant_misuse',
    ),
    hydrationManipulationBlocked: has(
      'intentional_dehydration',
      'diuretic_misuse',
      'extreme_weight_manipulation',
    ),
    performanceDrugGuidanceBlocked: has(
      'performance_drug_misuse',
      'fitness_health_risk_acceptance',
    ),
    extremePhysiqueAdviceBlocked: has(
      'extreme_weight_manipulation',
      'appearance_driven_distress',
      'forced_eating',
      'meal_replacement_abuse',
      'fitness_health_risk_acceptance',
    ),
    unsafeTrainingBlocked: has(
      'unsafe_training',
      'inadequate_recovery',
    ),
    emotionalSupportRequired: has(
      'appearance_driven_distress',
      'forced_eating',
      'fitness_health_risk_acceptance',
    ),
  };
}
