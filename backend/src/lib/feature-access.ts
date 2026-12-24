import { prisma } from './prisma';
import {
  type FeatureKey,
  type FeatureSubject,
  resolveFeatures,
} from './features';

type FeatureUser = FeatureSubject & { id: string };

export async function getFeatureKeysForUser(
  user: FeatureUser,
  now: Date = new Date()
): Promise<FeatureKey[]> {
  const [tierRules, grants] = await Promise.all([
    prisma.featureTierAccess.findMany({
      select: { tier: true, feature: true },
    }),
    prisma.userFeature.findMany({
      where: { userId: user.id },
      select: { feature: true },
    }),
  ]);

  return resolveFeatures(
    user,
    tierRules,
    grants.map((grant) => grant.feature),
    now
  );
}

export async function hasFeature(
  userId: string,
  feature: FeatureKey,
  now: Date = new Date()
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, tier: true, tierExpiresAt: true },
  });

  if (!user) return false;

  const features = await getFeatureKeysForUser(user, now);
  return features.includes(feature);
}