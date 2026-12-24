import { Prisma } from '@prisma/client';
import { MEMBERSHIP_TIERS, resolveEffectiveTier } from './membership';

export const SUPPORT_MESSAGES_FEATURE = 'support_messages';

type FeatureGrant = {
  feature: string;
};

type AccessSubject = {
  tier: string;
  tierExpiresAt: Date | null;
  featureGrants: readonly FeatureGrant[];
};

export function buildSupportAccessWhere(
  allowedTiers: ReadonlySet<string>,
  now: Date
): Prisma.UserWhereInput {
  const paidTiers = MEMBERSHIP_TIERS.filter((tier) => tier !== 'free');
  const conditions: Prisma.UserWhereInput[] = [];

  for (const tier of paidTiers) {
    if (allowedTiers.has(tier)) {
      conditions.push({
        tier,
        OR: [{ tierExpiresAt: null }, { tierExpiresAt: { gt: now } }],
      });
    }
  }

  if (allowedTiers.has('free')) {
    conditions.push({
      NOT: {
        OR: paidTiers.map((tier) => ({
          tier,
          OR: [{ tierExpiresAt: null }, { tierExpiresAt: { gt: now } }],
        })),
      },
    });
  }

  return {
    OR: [
      ...conditions,
      { featureGrants: { some: { feature: SUPPORT_MESSAGES_FEATURE } } },
    ],
  };
}

export function userHasSupportAccess(
  user: AccessSubject,
  allowedTiers: ReadonlySet<string>,
  now: Date
): boolean {
  if (
    user.featureGrants.some(
      (grant) => grant.feature === SUPPORT_MESSAGES_FEATURE
    )
  ) {
    return true;
  }

  return allowedTiers.has(
    resolveEffectiveTier(user.tier, user.tierExpiresAt, now)
  );
}
