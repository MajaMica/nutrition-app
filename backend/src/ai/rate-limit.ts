const WINDOW_MS = 60_000;
const MAX_REQUESTS = 15;
const MAX_ACTIVE = 20;

interface RequestWindow {
  count: number;
  expiresAt: number;
}

const windows = new Map<string, RequestWindow>();
const active = new Set<string>();

const cleanup = setInterval(() => {
  const now = Date.now();

  for (const [userId, window] of windows) {
    if (window.expiresAt <= now) {
      windows.delete(userId);
    }
  }
}, WINDOW_MS);

cleanup.unref();

export function acquireChatSlot(userId: string): boolean {
  if (active.has(userId) || active.size >= MAX_ACTIVE) {
    return false;
  }

  const now = Date.now();
  let window = windows.get(userId);

  if (!window || window.expiresAt <= now) {
    window = {
      count: 0,
      expiresAt: now + WINDOW_MS,
    };

    windows.set(userId, window);
  }

  if (window.count >= MAX_REQUESTS) {
    return false;
  }

  window.count += 1;
  active.add(userId);

  return true;
}

export function releaseChatSlot(userId: string): void {
  active.delete(userId);
}
