import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { apiGetAuth } from "../lib/api";

const POLL_MS = 15000;

export function useSupportUnread(enabled: boolean) {
  const [unread, setUnread] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) {
        setUnread(0);
        return;
      }

      let cancelled = false;
      let inFlight = false;

      async function load() {
        if (inFlight) return;
        inFlight = true;

        try {
          const data = await apiGetAuth<{ unread: number }>(
            "/support/unread"
          );
          if (!cancelled) setUnread(data.unread);
        } catch {
          if (!cancelled) setUnread(0);
        } finally {
          inFlight = false;
        }
      }

      void load();
      const timer = setInterval(load, POLL_MS);

      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }, [enabled])
  );

  return unread;
}
