import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseLimit } from '../lib/pagination';
import { parseBeforeDate, parseSupportMessage } from '../lib/support';
import { acquireSupportMessageSlot } from '../lib/support-rate-limit';

const router = Router();

router.get('/unread', async (req: AuthRequest, res) => {
  try {
    const unread = await prisma.supportMessage.count({
      where: {
        userId: req.user!.id,
        senderRole: 'admin',
        readAt: null,
      },
    });

    res.json({ unread });
  } catch (error) {
    console.error(
      'Support unread count failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load unread count' });
  }
});

router.get('/messages', async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const limit = parseLimit(req.query.limit);
    const before = parseBeforeDate(req.query.before);

    if (before === null) {
      return res.status(400).json({ error: 'Invalid before' });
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

    res.json({ messages: page.reverse(), hasMore });
  } catch (error) {
    console.error(
      'Support message list failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

router.post('/messages', async (req: AuthRequest, res) => {
  try {
    const parsed = parseSupportMessage(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const userId = req.user!.id;

    if (!acquireSupportMessageSlot(userId)) {
      return res.status(429).json({ error: 'Too many messages' });
    }

    const message = await prisma.supportMessage.create({
      data: {
        userId,
        senderId: userId,
        senderRole: 'user',
        body: parsed.value.body,
      },
    });

    res.status(201).json(message);
  } catch (error) {
    console.error(
      'Support message send failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to send message' });
  }
});

router.post('/read', async (req: AuthRequest, res) => {
  try {
    await prisma.supportMessage.updateMany({
      where: {
        userId: req.user!.id,
        senderRole: 'admin',
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    res.json({ ok: true });
  } catch (error) {
    console.error(
      'Support message read failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
});

export default router;
