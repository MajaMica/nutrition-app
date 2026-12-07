export type PersonalProfileForm = {
  name: string;
  birthYear: string;
  gender: string | null;
  height: string;
  weight: string;
  targetWeight: string;
  activityLevel: string | null;
  goal: string | null;
};

export type ProfileField =
  | "birthYear"
  | "height"
  | "weight"
  | "targetWeight";

export type ProfileErrors = Partial<Record<ProfileField, string>>;

function parseOptionalNumber(value: string): number | null {
  const normalized = value.trim().replace(",", ".");

  if (!normalized) return null;

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return NaN;
  }

  return Number(normalized);
}

export function validatePersonalProfile(form: PersonalProfileForm) {
  const errors: ProfileErrors = {};

  const birthYear = parseOptionalNumber(form.birthYear);
  const height = parseOptionalNumber(form.height);
  const weight = parseOptionalNumber(form.weight);
  const targetWeight = parseOptionalNumber(form.targetWeight);

  if (
    birthYear !== null &&
    (
      !Number.isInteger(birthYear) ||
      birthYear < 1000 ||
      birthYear > new Date().getFullYear()
    )
  ) {
    errors.birthYear = "account.invalidBirthYear";
  }

  if (
    height !== null &&
    (!Number.isInteger(height) || height <= 0)
  ) {
    errors.height = "account.invalidHeight";
  }

  if (
    weight !== null &&
    (!Number.isFinite(weight) || weight <= 0)
  ) {
    errors.weight = "account.invalidWeight";
  }

  if (
    targetWeight !== null &&
    (!Number.isFinite(targetWeight) || targetWeight <= 0)
  ) {
    errors.targetWeight = "account.invalidWeight";
  }

  return {
    errors,
    valid: Object.keys(errors).length === 0,
    payload: {
      name: form.name.trim() || null,
      birthYear,
      gender: form.gender,
      height,
      weight,
      targetWeight,
      activityLevel: form.activityLevel,
      goal: form.goal,
    },
  };
}
