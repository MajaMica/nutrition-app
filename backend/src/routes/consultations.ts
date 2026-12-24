import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import {
  buildConsultationOpenKey,
  CONSULTATION_CHAT_MESSAGE_LIMIT,
  CONSULTATION_CURRENCY,
  CONSULTATION_PRICE_CENTS,
  getConsultationPaymentProvider,
  parseConsultationRequest,
} from '../lib/consultations';
import { acquireConsultationRequestSlot } from '../lib/consultation-rate-limit';
import { parseSupportMessage } from '../lib/support';

const router = Router();

const consultationSelect = {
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
} satisfies Prisma.ConsultationSelect;

const messageSelect = {
  id: true,
  senderId: true,
  senderRole: true,
  body: true,
  createdAt: true,
} satisfies Prisma.ConsultationMessageSelect;

router.get('/config', (_req, res) => {
  res.json({
    amountCents: CONSULTATION_PRICE_CENTS,
    currency: CONSULTATION_CURRENCY,
    paymentProvider: getConsultationPaymentProvider(),
    chatMessageLimit: CONSULTATION_CHAT_MESSAGE_LIMIT,
  });
});

router.get('/', async (req: AuthRequest, res) => {
  try {
    const consultations = await prisma.consultation.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: consultationSelect,
    });

    res.json({ consultations });
  } catch (error) {
    console.error(
      'Consultation list failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load consultations' });
  }
});

router.post('/', async (req: AuthRequest, res) => {
  try {
    const provider = getConsultationPaymentProvider();

    if (!provider) {
      return res.status(503).json({ error: 'Payment is not available' });
    }

    const parsed = parseConsultationRequest(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const userId = req.user!.id;
    const input = parsed.value;
    const now = new Date();

    if (!acquireConsultationRequestSlot(userId)) {
      return res.status(429).json({ error: 'Too many consultation requests' });
    }

    const contactPhone =
      input.channel === 'whatsapp' || input.channel === 'viber'
        ? input.contactPhone
        : null;
    const proposedAt = input.channel === 'chat' ? null : input.proposedAt;

    const consultation = await prisma.consultation.create({
      data: {
        userId,
        channel: input.channel,
        status: 'pending',
        paymentStatus: 'paid',
        paymentProvider: provider,
        paidAt: now,
        amountCents: CONSULTATION_PRICE_CENTS,
        currency: CONSULTATION_CURRENCY,
        contactPhone,
        proposedAt,
        openKey: buildConsultationOpenKey(userId, input.channel),
      },
      select: consultationSelect,
    });

    res.status(201).json(consultation);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return res
        .status(409)
        .json({ error: 'An open consultation of this type already exists' });
    }

    console.error(
      'Consultation create failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to create consultation' });
  }
});

router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const consultation = await prisma.consultation.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      select: consultationSelect,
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
      'Consultation detail failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load consultation' });
  }
});

router.post('/:id/messages', async (req: AuthRequest, res) => {
  try {
    const parsed = parseSupportMessage(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const id = String(req.params.id);
    const userId = req.user!.id;

    const message = await prisma.$transaction(async (tx) => {
      const updated = await tx.consultation.updateMany({
        where: {
          id,
          userId,
          channel: 'chat',
          status: 'active',
          paymentStatus: 'paid',
          userMessageCount: { lt: CONSULTATION_CHAT_MESSAGE_LIMIT },
        },
        data: { userMessageCount: { increment: 1 } },
      });

      if (updated.count === 0) return null;

      return tx.consultationMessage.create({
        data: {
          consultationId: id,
          senderId: userId,
          senderRole: 'user',
          body: parsed.value.body,
        },
        select: messageSelect,
      });
    });

    if (!message) {
      const existing = await prisma.consultation.findFirst({
        where: { id, userId },
        select: { channel: true, status: true, userMessageCount: true },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Consultation not found' });
      }

      if (existing.channel !== 'chat') {
        return res
          .status(409)
          .json({ error: 'Consultation is not a chat' });
      }

      if (existing.status !== 'active') {
        return res
          .status(409)
          .json({ error: 'Consultation is not active' });
      }

      if (existing.userMessageCount >= CONSULTATION_CHAT_MESSAGE_LIMIT) {
        return res.status(409).json({ error: 'Message limit reached' });
      }

      return res.status(409).json({ error: 'Message could not be sent' });
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: consultationSelect,
    });

    res.status(201).json({ message, consultation });
  } catch (error) {
    console.error(
      'Consultation message send failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to send message' });
  }
});

router.post('/:id/cancel', async (req: AuthRequest, res) => {
  try {
    const id = String(req.params.id);
    const userId = req.user!.id;

    const updated = await prisma.consultation.updateMany({
      where: {
        id,
        userId,
        status: { in: ['pending', 'scheduled'] },
      },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
        openKey: null,
      },
    });

    if (updated.count === 0) {
      const existing = await prisma.consultation.findFirst({
        where: { id, userId },
        select: { id: true },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Consultation not found' });
      }

      return res
        .status(409)
        .json({ error: 'Consultation cannot be cancelled' });
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      select: consultationSelect,
    });

    res.json(consultation);
  } catch (error) {
    console.error(
      'Consultation cancel failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to cancel consultation' });
  }
});

export default router;
