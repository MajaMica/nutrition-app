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

router.put('/:id/membership', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.id);
    const parsed = parseMembershipUpdate(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: userSummarySelect,
    });

    if (!current) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { tier, tierSource, tierExpiresAt, reason } = parsed.value;

    const [updated] = await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { tier, tierSource, tierExpiresAt },
        select: userSummarySelect,
      }),
      prisma.membershipAuditLog.create({
        data: {
          userId,
          adminId: req.user!.id,
          adminEmail: req.user!.email,
          action: tier === 'free' ? 'revoke' : 'grant',
          before: snapshot(current),
          after: snapshot({ tier, tierSource, tierExpiresAt }),
          reason,
        },
      }),
    ]);

    const tierRules = await prisma.featureTierAccess.findMany({
      select: { tier: true, feature: true },
    });

    res.json(toUserSummary(updated, tierRules, new Date()));
  } catch (error) {
    console.error('Admin membership update failed', error);
    res.status(500).json({ error: 'Failed to update membership' });
  }
});

router.put('/:id/features', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.id);
    const parsed = parseFeatureList(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: userSummarySelect,
    });

    if (!current) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { toAdd, toRemove } = diffFeatureGrants(
      current.featureGrants.map((grant) => grant.feature),
      parsed.value
    );

    if (toAdd.length > 0 || toRemove.length > 0) {
      await prisma.$transaction([
        ...toAdd.map((feature) =>
          prisma.userFeature.create({
            data: {
              userId,
              feature,
              grantedById: req.user!.id,
              grantedByEmail: req.user!.email,
            },
          })
        ),
        ...toRemove.map((feature) =>
          prisma.userFeature.deleteMany({
            where: { userId, feature },
          })
        ),
        ...toAdd.map((feature) =>
          prisma.membershipAuditLog.create({
            data: {
              userId,
              adminId: req.user!.id,
              adminEmail: req.user!.email,
              action: 'feature_grant',
              after: { feature },
            },
          })
        ),
        ...toRemove.map((feature) =>
          prisma.membershipAuditLog.create({
            data: {
              userId,
              adminId: req.user!.id,
              adminEmail: req.user!.email,
              action: 'feature_revoke',
              before: { feature },
            },
          })
        ),
      ]);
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
    console.error('Admin feature update failed', error);
    res.status(500).json({ error: 'Failed to update features' });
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
