import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseLimit, parseOffset } from '../lib/pagination';
import { parseBeforeDate, parseSupportMessage } from '../lib/support';
import { notifySupportReply } from '../lib/push';
import {
  buildSupportAccessWhere,
  SUPPORT_MESSAGES_FEATURE,
  userHasSupportAccess,
} from '../lib/support-access';

const router = Router();

router.get('/threads', async (req: AuthRequest, res) => {
  try {
    const limit = parseLimit(req.query.limit);
    const offset = parseOffset(req.query.offset);
    const now = new Date();

    const [tierRules, lastMessages, unread] = await Promise.all([
      prisma.featureTierAccess.findMany({
        where: { feature: SUPPORT_MESSAGES_FEATURE },
        select: { tier: true },
      }),
      prisma.supportMessage.groupBy({
        by: ['userId'],
        _max: { createdAt: true },
      }),
      prisma.supportMessage.groupBy({
        by: ['userId'],
        where: { senderRole: 'user', readAt: null },
        _count: { _all: true },
      }),
    ]);

    const allowedTiers = new Set(tierRules.map((rule) => rule.tier));
    const lastByUser = new Map(
      lastMessages.map((row) => [row.userId, row._max.createdAt])
    );
    const unreadByUser = new Map(
      unread.map((row) => [row.userId, row._count._all])
    );
    const threadUserIds = [...lastByUser.keys()];
    const accessWhere = buildSupportAccessWhere(allowedTiers, now);
    const where: Prisma.UserWhereInput =
      threadUserIds.length > 0
        ? { OR: [accessWhere, { id: { in: threadUserIds } }] }
        : accessWhere;

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        tierExpiresAt: true,
        featureGrants: { select: { feature: true } },
      },
    });

    const threads = users
      .map((user) => ({
        user: { id: user.id, email: user.email, name: user.name },
        lastMessageAt: lastByUser.get(user.id) ?? null,
        unreadCount: unreadByUser.get(user.id) ?? 0,
        hasAccess: userHasSupportAccess(user, allowedTiers, now),
      }))
      .sort((left, right) => {
        if (left.lastMessageAt && right.lastMessageAt) {
          return right.lastMessageAt.getTime() - left.lastMessageAt.getTime();
        }
        if (left.lastMessageAt) return -1;
        if (right.lastMessageAt) return 1;
        return left.user.email.localeCompare(right.user.email);
      });

    const page = threads.slice(offset, offset + limit);

    res.json({
      threads: page,
      hasMore: threads.length > offset + limit,
    });
  } catch (error) {
    console.error(
      'Admin support threads failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load conversations' });
  }
});

router.get('/threads/:userId/messages', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.userId);
    const before = parseBeforeDate(req.query.before);
    const limit = parseLimit(req.query.limit);

    if (before === null) {
      return res.status(400).json({ error: 'Invalid before' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const messages = await prisma.supportMessage.findMany({
      where: {
        userId,
        ...(before ? { createdAt: { lt: before } } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });

    const hasMore = messages.length > limit;
    const page = hasMore ? messages.slice(0, limit) : messages;

    res.json({ user, messages: page.reverse(), hasMore });
  } catch (error) {
    console.error(
      'Admin support messages failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

router.post('/threads/:userId/messages', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.userId);
    const parsed = parseSupportMessage(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const message = await prisma.supportMessage.create({
      data: {
        userId,
        senderId: req.user!.id,
        senderRole: 'admin',
        body: parsed.value.body,
      },
    });

    void notifySupportReply(userId);

    res.status(201).json(message);
  } catch (error) {
    console.error(
      'Admin support send failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to send message' });
  }
});

router.post('/threads/:userId/read', async (req: AuthRequest, res) => {
  try {
    const userId = String(req.params.userId);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await prisma.supportMessage.updateMany({
      where: {
        userId,
        senderRole: 'user',
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    res.json({ ok: true });
  } catch (error) {
    console.error(
      'Admin support read failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
});

export default router;
