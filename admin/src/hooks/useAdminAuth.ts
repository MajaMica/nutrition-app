import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { verifyAdminAccess } from "../lib/adminAuth";

type AuthStatus =
  | "loading"
  | "authorized"
  | "unauthenticated"
  | "denied"
  | "error";

export function useAdminAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setInitialized(true);
      }
    );

    return () => data.subscription.unsubscribe();
  }, []);

  const token = session?.access_token ?? null;

  useEffect(() => {
    if (!initialized) return;

    if (!token) {
      setVerifiedToken(null);
      setStatus("unauthenticated");
      return;
    }

    const controller = new AbortController();

    setStatus("loading");
    setVerifiedToken(null);

    async function verify(accessToken: string) {
      try {
        const allowed = await verifyAdminAccess(
          accessToken,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setVerifiedToken(accessToken);
        setStatus(allowed ? "authorized" : "denied");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void verify(token);

    return () => controller.abort();
  }, [initialized, token, attempt]);

  const isAuthorized =
    status === "authorized" &&
    token !== null &&
    verifiedToken === token;

  return {
    status,
    isAuthorized,
    retry: () => setAttempt((value) => value + 1),
  };
}
