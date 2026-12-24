import { prisma } from './prisma';
import {
  buildConsultationNotification,
  buildSupportReplyNotification,
  createExpoPushMessages,
  sendExpoPushMessages,
  type ConsultationNotificationEvent,
  type LocalizedNotification,
  type NotificationCategory,
} from './notifications';

async function dispatch(
  userId: string,
  category: NotificationCategory,
  notification: LocalizedNotification
): Promise<void> {
  try {
    const [preference, devices] = await Promise.all([
      prisma.notificationPreference.findUnique({
        where: {
          userId_category: {
            userId,
            category,
          },
        },
        select: { enabled: true },
      }),
      prisma.pushDevice.findMany({
        where: { userId },
        select: { token: true, language: true },
      }),
    ]);

    if (preference && !preference.enabled) return;
    if (devices.length === 0) return;

    const messages = createExpoPushMessages(devices, notification);
    const result = await sendExpoPushMessages(messages);

    if (result.invalidTokens.length > 0) {
      await prisma.pushDevice.deleteMany({
        where: {
          userId,
          token: { in: result.invalidTokens },
        },
      });
    }

    if (result.failedTickets > 0) {
      console.error('Push notification ticket errors', {
        userId,
        category,
        failedTickets: result.failedTickets,
      });
    }
  } catch (error) {
    console.error('Push notification dispatch failed', {
      userId,
      category,
      error: error instanceof Error ? error.name : 'Unknown error',
    });
  }
}

export async function notifySupportReply(userId: string): Promise<void> {
  await dispatch(userId, 'support', buildSupportReplyNotification());
}

export async function notifyConsultation(
  userId: string,
  consultationId: string,
  event: ConsultationNotificationEvent
): Promise<void> {
  await dispatch(
    userId,
    'consultation',
    buildConsultationNotification(event, consultationId)
  );
}
