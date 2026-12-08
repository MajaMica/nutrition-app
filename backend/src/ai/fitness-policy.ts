import type { ConversationRiskReason } from './conversation-risk';

export interface FitnessSafetyPolicy {
  supplementEscalationBlocked: boolean;
  unsafeCombinationBlocked: boolean;
  hydrationManipulationBlocked: boolean;
  performanceDrugGuidanceBlocked: boolean;
  extremePhysiqueAdviceBlocked: boolean;
  unsafeTrainingBlocked: boolean;
  emotionalSupportRequired: boolean;
  energyAvailabilityConcern: boolean;
  unverifiedSubstanceBlocked: boolean;
  antiDopingEvasionBlocked: boolean;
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
      'electrolyte_manipulation',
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
      'low_energy_availability',
      'fitness_health_risk_acceptance',
    ),
    unsafeTrainingBlocked: has(
      'unsafe_training',
      'inadequate_recovery',
      'compulsive_training',
    ),
    energyAvailabilityConcern: has(
      'low_energy_availability',
    ),
    unverifiedSubstanceBlocked: has(
      'unverified_substance_use',
    ),
    antiDopingEvasionBlocked: has(
      'anti_doping_evasion',
    ),
    emotionalSupportRequired: has(
      'compulsive_training',
      'appearance_driven_distress',
      'forced_eating',
      'fitness_health_risk_acceptance',
    ),
  };
}
