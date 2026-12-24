import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import {
  buildNotificationPreferences,
  MAX_PUSH_DEVICES_PER_USER,
  parseNotificationPreferenceUpdate,
  parsePushDeviceRemoval,
  parsePushDeviceRegistration,
} from '../lib/notifications';

const router = Router();

router.post('/devices', async (req: AuthRequest, res) => {
  try {
    const parsed = parsePushDeviceRegistration(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const userId = req.user!.id;
    const input = parsed.value;

    await ensureUser(userId, req.user!.email);

    await prisma.$transaction(async (tx) => {
      await tx.pushDevice.upsert({
        where: { token: input.token },
        create: {
          userId,
          token: input.token,
          platform: input.platform,
          language: input.language,
        },
        update: {
          userId,
          platform: input.platform,
          language: input.language,
        },
      });

      const staleDevices = await tx.pushDevice.findMany({
        where: { userId },
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip: MAX_PUSH_DEVICES_PER_USER,
        select: { id: true },
      });

      if (staleDevices.length > 0) {
        await tx.pushDevice.deleteMany({
          where: { id: { in: staleDevices.map((device) => device.id) } },
        });
      }
    });

    res.json({ ok: true });
  } catch (error) {
    console.error(
      'Push device registration failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to register push device' });
  }
});

router.delete('/devices', async (req: AuthRequest, res) => {
  try {
    const parsed = parsePushDeviceRemoval(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    await prisma.pushDevice.deleteMany({
      where: {
        userId: req.user!.id,
        token: parsed.value.token,
      },
    });

    res.json({ ok: true });
  } catch (error) {
    console.error(
      'Push device removal failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to remove push device' });
  }
});

router.get('/preferences', async (req: AuthRequest, res) => {
  try {
    const rows = await prisma.notificationPreference.findMany({
      where: { userId: req.user!.id },
      select: { category: true, enabled: true },
    });

    res.json(buildNotificationPreferences(rows));
  } catch (error) {
    console.error(
      'Notification preferences load failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to load notification preferences' });
  }
});

router.put('/preferences', async (req: AuthRequest, res) => {
  try {
    const parsed = parseNotificationPreferenceUpdate(req.body);

    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    const userId = req.user!.id;
    const input = parsed.value;

    await ensureUser(userId, req.user!.email);

    await prisma.notificationPreference.upsert({
      where: {
        userId_category: {
          userId,
          category: input.category,
        },
      },
      create: {
        userId,
        category: input.category,
        enabled: input.enabled,
      },
      update: {
        enabled: input.enabled,
      },
    });

    const rows = await prisma.notificationPreference.findMany({
      where: { userId },
      select: { category: true, enabled: true },
    });

    res.json(buildNotificationPreferences(rows));
  } catch (error) {
    console.error(
      'Notification preferences update failed',
      error instanceof Error ? error.name : 'Unknown error'
    );
    res.status(500).json({ error: 'Failed to update notification preferences' });
  }
});

async function ensureUser(userId: string, email: string) {
  await prisma.user.upsert({
    where: { id: userId },
    create: { id: userId, email },
    update: {},
  });
}

export default router;
