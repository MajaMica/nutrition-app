export const CONSULTATION_REQUEST_LIMIT = 10;
export const CONSULTATION_REQUEST_WINDOW_MS = 60 * 60 * 1000;

type RequestWindow = {
  count: number;
  expiresAt: number;
};

const windows = new Map<string, RequestWindow>();

const cleanup = setInterval(() => {
  const now = Date.now();

  for (const [userId, window] of windows) {
    if (window.expiresAt <= now) {
      windows.delete(userId);
    }
  }
}, CONSULTATION_REQUEST_WINDOW_MS);

cleanup.unref();

export function acquireConsultationRequestSlot(
  userId: string,
  now: number = Date.now()
): boolean {
  let window = windows.get(userId);

  if (!window || window.expiresAt <= now) {
    window = {
      count: 0,
      expiresAt: now + CONSULTATION_REQUEST_WINDOW_MS,
    };

    windows.set(userId, window);
  }

  if (window.count >= CONSULTATION_REQUEST_LIMIT) {
    return false;
  }

  window.count += 1;

  return true;
}
