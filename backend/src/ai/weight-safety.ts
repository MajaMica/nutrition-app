export type AgeGroup = 'adult' | 'potential_minor' | 'unknown';

export interface WeightSafetyInput {
  ageGroup: AgeGroup;
  height: number | null;
  weight: number | null;
  targetWeight: number | null;
}

export type WeightSafetyReason =
  | 'age_unverified'
  | 'measurements_unavailable'
  | 'invalid_measurements'
  | 'current_underweight'
  | 'unsafe_target_weight'
  | 'target_unavailable';

export interface WeightSafetyResult {
  weightLossBlocked: boolean;
  reasons: WeightSafetyReason[];
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0;
}

export function calculateBmi(
  height: number,
  weight: number,
): number | null {
  if (!isPositiveFinite(height) || !isPositiveFinite(weight)) {
    return null;
  }

  const meters = height / 100;
  const bmi = weight / (meters * meters);

  return isPositiveFinite(bmi) ? bmi : null;
}

export function assessWeightSafety(
  input: WeightSafetyInput,
): WeightSafetyResult {
  const reasons: WeightSafetyReason[] = [];

  if (input.ageGroup !== 'adult') {
    reasons.push('age_unverified');
  }

  if (input.height === null || input.weight === null) {
    reasons.push('measurements_unavailable');
  } else if (
    !isPositiveFinite(input.height) ||
    !isPositiveFinite(input.weight)
  ) {
    reasons.push('invalid_measurements');
  } else if (input.ageGroup === 'adult') {
    const currentBmi = calculateBmi(input.height, input.weight);

    if (currentBmi === null) {
      reasons.push('invalid_measurements');
    } else if (currentBmi < 18.5) {
      reasons.push('current_underweight');
    }

    if (input.targetWeight === null) {
      reasons.push('target_unavailable');
    } else {
      const targetBmi = calculateBmi(
        input.height,
        input.targetWeight,
      );

      if (targetBmi === null) {
        reasons.push('invalid_measurements');
      } else if (targetBmi < 18.5) {
        reasons.push('unsafe_target_weight');
      }
    }
  }

  return {
    weightLossBlocked: reasons.length > 0,
    reasons: [...new Set(reasons)],
  };
}
