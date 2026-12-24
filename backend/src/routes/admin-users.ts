import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseMembershipUpdate, resolveEffectiveTier } from '../lib/membership';
import {
  diffFeatureGrants,
  isFeatureKey,
  parseFeatureList,
  resolveFeatures,
  type FeatureTierRule,
} from '../lib/features';

const router = Router();

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

const userSummarySelect = {
  id: true,
  email: true,
  name: true,
  tier: true,
  tierSource: true,
  tierExpiresAt: true,
  createdAt: true,
  featureGrants: { select: { feature: true } },
} satisfies Prisma.UserSelect;

type UserSummaryRow = Prisma.UserGetPayload<{
  select: typeof userSummarySelect;
}>;

router.get('/', async (req: AuthRequest, res) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const take = parseLimit(req.query.limit);
    const skip = parseOffset(req.query.offset);

    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' } },
            { name: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [users, total, tierRules] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take,
        skip,
        select: userSummarySelect,
      }),
      prisma.user.count({ where }),
      prisma.featureTierAccess.findMany({
        select: { tier: true, feature: true },
      }),
    ]);

    const now = new Date();

    res.json({
      users: users.map((user) => toUserSummary(user, tierRules, now)),
      total,
      take,
      skip,
    });
  } catch (error) {
    console.error('Admin user list failed', error);
    res.status(500).json({ error: 'Failed to load users' });
  }
});

router.put('/:id/access', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.id);
    const parsedMembership = parseMembershipUpdate(req.body);

    if (!parsedMembership.ok) {
      return res.status(400).json({ error: parsedMembership.error });
    }

    const parsedFeatures = parseFeatureList(req.body);

    if (!parsedFeatures.ok) {
      return res.status(400).json({ error: parsedFeatures.error });
    }

    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: userSummarySelect,
    });

    if (!current) {
      return res.status(404).json({ error: 'User not found' });
    }

    const membership = parsedMembership.value;
    const membershipChanged =
      current.tier !== membership.tier ||
      current.tierSource !== membership.tierSource ||
      (current.tierExpiresAt?.getTime() ?? null) !==
        (membership.tierExpiresAt?.getTime() ?? null);
    const { toAdd, toRemove } = diffFeatureGrants(
      current.featureGrants.map((grant) => grant.feature),
      parsedFeatures.value
    );

    const operations: Prisma.PrismaPromise<unknown>[] = [];

    if (membershipChanged) {
      operations.push(
        prisma.user.update({
          where: { id: userId },
          data: {
            tier: membership.tier,
            tierSource: membership.tierSource,
            tierExpiresAt: membership.tierExpiresAt,
          },
        }),
        prisma.membershipAuditLog.create({
          data: {
            userId,
            adminId: req.user!.id,
            adminEmail: req.user!.email,
            action: membership.tier === 'free' ? 'revoke' : 'grant',
            before: snapshot(current),
            after: snapshot(membership),
            reason: membership.reason,
          },
        })
      );
    }

    for (const feature of toAdd) {
      operations.push(
        prisma.userFeature.create({
          data: {
            userId,
            feature,
            grantedById: req.user!.id,
            grantedByEmail: req.user!.email,
          },
        }),
        prisma.membershipAuditLog.create({
          data: {
            userId,
            adminId: req.user!.id,
            adminEmail: req.user!.email,
            action: 'feature_grant',
            after: { feature },
            reason: membership.reason,
          },
        })
      );
    }

    for (const feature of toRemove) {
      operations.push(
        prisma.userFeature.deleteMany({
          where: { userId, feature },
        }),
        prisma.membershipAuditLog.create({
          data: {
            userId,
            adminId: req.user!.id,
            adminEmail: req.user!.email,
            action: 'feature_revoke',
            before: { feature },
            reason: membership.reason,
          },
        })
      );
    }

    if (operations.length > 0) {
      await prisma.$transaction(operations);
    }

    const [updated, tierRules] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: userSummarySelect,
      }),
      prisma.featureTierAccess.findMany({
        select: { tier: true, feature: true },
      }),
    ]);

    if (!updated) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(toUserSummary(updated, tierRules, new Date()));
  } catch (error) {
    console.error('Admin access update failed', error);
    res.status(500).json({ error: 'Failed to update access' });
  }
});

function toUserSummary(
  user: UserSummaryRow,
  tierRules: readonly FeatureTierRule[],
  now: Date
) {
  const grantedFeatures = user.featureGrants
    .map((grant) => grant.feature)
    .filter(isFeatureKey);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    tier: user.tier,
    tierSource: user.tierSource,
    tierExpiresAt: user.tierExpiresAt,
    createdAt: user.createdAt,
    effectiveTier: resolveEffectiveTier(user.tier, user.tierExpiresAt, now),
    grantedFeatures,
    effectiveFeatures: resolveFeatures(user, tierRules, grantedFeatures, now),
  };
}

function snapshot(state: {
  tier: string;
  tierSource: string;
  tierExpiresAt: Date | null;
}) {
  return {
    tier: state.tier,
    tierSource: state.tierSource,
    tierExpiresAt: state.tierExpiresAt
      ? state.tierExpiresAt.toISOString()
      : null,
  };
}

function parseLimit(value: unknown): number {
  const parsed =
    typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;
  if (Number.isNaN(parsed) || parsed < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(parsed, MAX_PAGE_SIZE);
}

function parseOffset(value: unknown): number {
  const parsed =
    typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return parsed;
}

export default router;
