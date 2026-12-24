import { Response, Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { parseLimit, parseOffset } from '../lib/pagination';
import {
  CONSULTATION_CALL_CHANNELS,
  parseConsultationSchedule,
} from '../lib/consultations';
import { parseSupportMessage } from '../lib/support';
import { notifyConsultation } from '../lib/push';

const router = Router();

const adminConsultationSelect = {
  id: true,
  userId: true,
  channel: true,
  status: true,
  paymentStatus: true,
  paymentProvider: true,
  paidAt: true,
  amountCents: true,
  currency: true,
  userMessageCount: true,
  contactPhone: true,
  proposedAt: true,
  scheduledAt: true,
  meetingLink: true,
  startedAt: true,
  completedAt: true,
  cancelledAt: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.ConsultationSelect;

const messageSelect = {
  id: true,
  senderId: true,
  senderRole: true,
  body: true,
  createdAt: true,
} satisfies Prisma.ConsultationMessageSelect;

router.get('/', async (req: AuthRequest, res) => {
  try {
    const limit = parseLimit(req.query.limit);
    const offset = parseOffset(req.query.offset);
    const rows = await prisma.consultation.findMany({
      where: { paymentStatus: 'paid' },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      skip: offset,
      select: adminConsultationSelect,
    });

    const hasMore = rows.length > limit;

    res.json({
      consultations: hasMore ? rows.slice(0, limit) : rows,
      hasMore,
    });
  } catch (error) {
    console.error(
      'Admin consultation list failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load consultations' });
  }
});

router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const consultation = await prisma.consultation.findUnique({
      where: { id: String(req.params.id) },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    const messages =
      consultation.channel === 'chat'
        ? (
            await prisma.consultationMessage.findMany({
              where: { consultationId: consultation.id },
              orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
              take: 100,
              select: messageSelect,
            })
          ).reverse()
        : [];

    res.json({ consultation, messages });
  } catch (error) {
    console.error(
      'Admin consultation detail failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load consultation' });
  }
});

router.post('/:id/accept', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);

    const updated = await prisma.consultation.updateMany({
      where: {
        id,
        channel: 'chat',
        status: 'pending',
        paymentStatus: 'paid',
      },
      data: { status: 'active', startedAt: new Date() },
    });

    if (updated.count === 0) {
      return respondForFailedTransition(
        id,
        res,
        'Consultation is not pending'
      );
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    void notifyConsultation(consultation.userId, consultation.id, 'accepted');

    res.json(consultation);
  } catch (error) {
    console.error(
      'Admin consultation accept failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to accept consultation' });
  }
});

router.post('/:id/close', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);

    const updated = await prisma.consultation.updateMany({
      where: { id, channel: 'chat', status: 'active' },
      data: {
        status: 'completed',
        completedAt: new Date(),
        openKey: null,
      },
    });

    if (updated.count === 0) {
      return respondForFailedTransition(
        id,
        res,
        'Consultation is not active'
      );
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    void notifyConsultation(consultation.userId, consultation.id, 'completed');

    res.json(consultation);
  } catch (error) {
    console.error(
      'Admin consultation close failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to close consultation' });
  }
});

router.post('/:id/messages', async (req: AuthRequest, res) => {
  try {
    const parsed = parseSupportMessage(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const id = String(req.params.id);

    const result = await prisma.$transaction(async (tx) => {
      const consultation = await tx.consultation.findUnique({
        where: { id },
        select: { channel: true, status: true, userId: true },
      });

      if (
        !consultation ||
        consultation.channel !== 'chat' ||
        consultation.status !== 'active'
      ) {
        return null;
      }

      const message = await tx.consultationMessage.create({
        data: {
          consultationId: id,
          senderId: req.user!.id,
          senderRole: 'admin',
          body: parsed.value.body,
        },
        select: messageSelect,
      });

      return { message, userId: consultation.userId };
    });

    if (!result) {
      const existing = await prisma.consultation.findUnique({
        where: { id },
        select: { channel: true, status: true },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Consultation not found' });
      }

      if (existing.channel !== 'chat') {
        return res
          .status(409)
          .json({ error: 'Consultation is not a chat' });
      }

      return res
        .status(409)
        .json({ error: 'Consultation is not active' });
    }

    void notifyConsultation(result.userId, id, 'message');

    res.status(201).json(result.message);
  } catch (error) {
    console.error(
      'Admin consultation message failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to send message' });
  }
});

router.put('/:id/schedule', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);
    const parsed = parseConsultationSchedule(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const existing = await prisma.consultation.findUnique({
      where: { id },
      select: { channel: true, status: true, meetingLink: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    if (
      !(CONSULTATION_CALL_CHANNELS as readonly string[]).includes(
        existing.channel
      )
    ) {
      return res
        .status(409)
        .json({ error: 'Consultation is not a call' });
    }

    if (existing.status !== 'pending' && existing.status !== 'scheduled') {
      return res
        .status(409)
        .json({ error: 'Consultation cannot be scheduled' });
    }

    const meetingLink =
      existing.channel === 'meet'
        ? parsed.value.meetingLink ?? existing.meetingLink
        : null;

    if (existing.channel === 'meet' && !meetingLink) {
      return res.status(400).json({ error: 'Meeting link is required' });
    }

    const updated = await prisma.consultation.updateMany({
      where: { id, status: { in: ['pending', 'scheduled'] } },
      data: {
        status: 'scheduled',
        scheduledAt: parsed.value.scheduledAt,
        meetingLink,
      },
    });

    if (updated.count === 0) {
      return res
        .status(409)
        .json({ error: 'Consultation cannot be scheduled' });
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    void notifyConsultation(consultation.userId, consultation.id, 'scheduled');

    res.json(consultation);
  } catch (error) {
    console.error(
      'Admin consultation schedule failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to schedule consultation' });
  }
});

router.post('/:id/complete', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);
    const updated = await prisma.consultation.updateMany({
      where: {
        id,
        channel: { in: [...CONSULTATION_CALL_CHANNELS] },
        status: 'scheduled',
      },
      data: {
        status: 'completed',
        completedAt: new Date(),
        openKey: null,
      },
    });

    if (updated.count === 0) {
      return respondForFailedTransition(
        id,
        res,
        'Consultation is not scheduled'
      );
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    void notifyConsultation(consultation.userId, consultation.id, 'completed');

    res.json(consultation);
  } catch (error) {
    console.error(
      'Admin consultation complete failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to complete consultation' });
  }
});

router.post('/:id/cancel', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);
    const updated = await prisma.consultation.updateMany({
      where: { id, status: { in: ['pending', 'scheduled'] } },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
        openKey: null,
      },
    });

    if (updated.count === 0) {
      return respondForFailedTransition(
        id,
        res,
        'Consultation cannot be cancelled'
      );
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: adminConsultationSelect,
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    void notifyConsultation(consultation.userId, consultation.id, 'cancelled');

    res.json(consultation);
  } catch (error) {
    console.error(
      'Admin consultation cancel failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to cancel consultation' });
  }
});

async function respondForFailedTransition(
  id: string,
  res: Response,
  message: string
) {
  const existing = await prisma.consultation.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Consultation not found' });
  }

  return res.status(409).json({ error: message });
}

export default router;
