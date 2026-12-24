import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseLimit, parseOffset } from '../lib/pagination';
import { parseBeforeDate, parseSupportMessage } from '../lib/support';

const router = Router();

router.get('/threads', async (req: AuthRequest, res) => {
  try {
    const limit = parseLimit(req.query.limit);
    const offset = parseOffset(req.query.offset);

    const groups = await prisma.supportMessage.groupBy({
      by: ['userId'],
      _max: { createdAt: true },
      orderBy: { _max: { createdAt: 'desc' } },
      take: limit + 1,
      skip: offset,
    });

    const hasMore = groups.length > limit;
    const page = hasMore ? groups.slice(0, limit) : groups;
    const userIds = page.map((group) => group.userId);

    const [users, unread] = await Promise.all([
      prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true, name: true },
      }),
      prisma.supportMessage.groupBy({
        by: ['userId'],
        where: {
          userId: { in: userIds },
          senderRole: 'user',
          readAt: null,
        },
        _count: { _all: true },
      }),
    ]);

    const usersById = new Map(users.map((user) => [user.id, user]));
    const unreadByUser = new Map(
      unread.map((row) => [row.userId, row._count._all])
    );

    const threads = page.flatMap((group) => {
      const user = usersById.get(group.userId);
      const lastMessageAt = group._max.createdAt;

      if (!user || !lastMessageAt) return [];

      return [
        {
          user,
          lastMessageAt,
          unreadCount: unreadByUser.get(group.userId) ?? 0,
        },
      ];
    });

    res.json({ threads, hasMore });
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
