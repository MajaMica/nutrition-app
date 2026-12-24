export type ConsultationChannel = "chat" | "whatsapp" | "viber" | "meet";

export type ConsultationStatus =
  | "pending"
  | "active"
  | "scheduled"
  | "completed"
  | "cancelled";

export type Consultation = {
  id: string;
  userId: string;
  channel: ConsultationChannel;
  status: ConsultationStatus;
  paymentStatus: string;
  paymentProvider: string | null;
  paidAt: string | null;
  amountCents: number;
  currency: string;
  userMessageCount: number;
  contactPhone: string | null;
  proposedAt: string | null;
  scheduledAt: string | null;
  meetingLink: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ConsultationMessage = {
  id: string;
  senderId: string;
  senderRole: "user" | "admin";
  body: string;
  createdAt: string;
};

export type ConsultationConfig = {
  amountCents: number;
  currency: string;
  paymentProvider: "mock" | null;
  chatMessageLimit: number;
};

export type ConsultationsResponse = {
  consultations: Consultation[];
};

export type ConsultationDetailResponse = {
  consultation: Consultation;
  messages: ConsultationMessage[];
};

export function isCallChannel(channel: ConsultationChannel): boolean {
  return channel !== "chat";
}

export function isValidContactPhone(value: string): boolean {
  const compact = value.trim().replace(/[\s\-().\/]/g, "");

  return /^\+?\d{7,15}$/.test(compact);
}

export function mergeConsultationMessages(
  current: ConsultationMessage[],
  incoming: ConsultationMessage[]
): ConsultationMessage[] {
  const byId = new Map<string, ConsultationMessage>();

  for (const message of [...current, ...incoming]) {
    byId.set(message.id, message);
  }

  return [...byId.values()].sort((left, right) => {
    const difference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();

    return difference !== 0 ? difference : left.id.localeCompare(right.id);
  });
}

export function formatConsultationMoney(
  amountCents: number,
  currency: string,
  locale: string
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amountCents / 100);
}

export function formatConsultationDateTime(
  value: string,
  locale: string
): string {
  return new Date(value).toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
