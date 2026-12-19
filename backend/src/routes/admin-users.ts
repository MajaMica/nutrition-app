import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseMembershipUpdate } from '../lib/membership';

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
} satisfies Prisma.UserSelect;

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

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take,
        skip,
        select: userSummarySelect,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ users, total, take, skip });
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

    res.json(updated);
  } catch (error) {
    console.error('Admin membership update failed', error);
    res.status(500).json({ error: 'Failed to update membership' });
  }
});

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
