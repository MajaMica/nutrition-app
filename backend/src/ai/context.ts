import { prisma } from '../lib/prisma';

export async function loadUserContext(userId: string) {
  const profile = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      birthYear: true,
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

  const ageGroup =
    profile.birthYear === null ||
    profile.birthYear > currentYear ||
    profile.birthYear < currentYear - 120
      ? 'unknown'
      : currentYear - profile.birthYear < 19
        ? 'potential_minor'
        : 'adult';

  return {
    ageGroup,
    goal: profile.goal,
    activityLevel: profile.activityLevel,
    dietType: profile.dietType,
    allergies: profile.allergies,
    dislikedFoods: profile.dislikedFoods,
    onboardingDone: profile.onboardingDone,
  };
}

export type UserContext = Awaited<ReturnType<typeof loadUserContext>>;
