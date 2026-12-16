import { prisma } from '../lib/prisma';
import { sanitizeProfileContext } from './profile-context';
import type { ProfileContext } from './profile-context';
import type {
  AgeGroup,
  WeightSafetyInput,
} from './weight-safety';

export interface UserContext {
  safety: WeightSafetyInput;
  personalization: ProfileContext & {
    ageGroup: AgeGroup;
    onboardingDone: boolean;
  };
}

export async function loadUserContext(
  userId: string,
): Promise<UserContext | null> {
  const profile = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      birthYear: true,
      height: true,
      weight: true,
      targetWeight: true,
      goal: true,
      activityLevel: true,
      dietType: true,
      allergies: true,
      dislikedFoods: true,
      onboardingDone: true,
    },
  });

  if (!profile) {
    return null;
  }

  const currentYear = new Date().getUTCFullYear();

  const ageGroup: AgeGroup =
    profile.birthYear === null ||
    profile.birthYear > currentYear ||
    profile.birthYear < currentYear - 120
      ? 'unknown'
      : currentYear - profile.birthYear < 19
        ? 'potential_minor'
        : 'adult';

  return {
    safety: {
      ageGroup,
      height: profile.height,
      weight: profile.weight,
      targetWeight: profile.targetWeight,
    },
    personalization: {
      ...sanitizeProfileContext(profile),
      ageGroup,
      onboardingDone: profile.onboardingDone,
    },
  };
}
