export const SUPPORT_MESSAGE_LIMIT = 10;
export const SUPPORT_MESSAGE_WINDOW_MS = 60_000;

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
}, SUPPORT_MESSAGE_WINDOW_MS);

cleanup.unref();

export function acquireSupportMessageSlot(
  userId: string,
  now: number = Date.now()
): boolean {
  let window = windows.get(userId);

  if (!window || window.expiresAt <= now) {
    window = {
      count: 0,
      expiresAt: now + SUPPORT_MESSAGE_WINDOW_MS,
    };

    windows.set(userId, window);
  }

  if (window.count >= SUPPORT_MESSAGE_LIMIT) {
    return false;
  }

  window.count += 1;

  return true;
}
