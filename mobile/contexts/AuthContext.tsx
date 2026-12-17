import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import {
  hasPendingRecovery,
  clearPendingRecovery,
} from "../lib/passwordRecovery";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isReady: boolean;
  isAuthenticated: boolean;
  isRecovering: boolean;
  initializationError: boolean;
  dismissRecovery: () => void;
  passwordResetCompleted: boolean;
  setPasswordResetCompleted: (completed: boolean) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const [passwordResetCompleted, setPasswordResetCompleted] =
    useState(false);
  const [initializationError, setInitializationError] =
    useState(false);

  useEffect(() => {
    let active = true;
    let initializing = true;
    let revision = 0;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active || initializing) return;

      if (event === "SIGNED_OUT") {
        const currentRevision = ++revision;
        setSession(null);
        setIsReady(false);

        void clearPendingRecovery()
          .then(() => {
            if (!active || revision !== currentRevision) return;

            setIsRecovering(false);
            setInitializationError(false);
            setIsReady(true);
          })
          .catch(() => {
            if (!active || revision !== currentRevision) return;

            setInitializationError(true);
            setIsReady(true);
          });

        return;
      }

      if (event === "PASSWORD_RECOVERY") {
        ++revision;
        setIsRecovering(true);
        setSession(nextSession);
        setInitializationError(false);
        setIsReady(true);
        return;
      }

      if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        const currentRevision = ++revision;
        setIsReady(false);

        void hasPendingRecovery()
          .then((pending) => {
            if (!active || revision !== currentRevision) return;

            setIsRecovering(pending);
            setSession(nextSession);
            setInitializationError(false);
            setIsReady(true);
          })
          .catch(() => {
            if (!active || revision !== currentRevision) return;

            setSession(null);
            setInitializationError(true);
            setIsReady(true);
          });

        return;
      }

      setSession(nextSession);
    });

    async function initialize() {
      try {
        const [pending, initialSession] = await Promise.all([
          hasPendingRecovery(),
          supabase.auth.getSession(),
        ]);

        if (pending) {
          const { error } = await supabase.auth.signOut({
            scope: "local",
          });

          if (error) throw error;

          await clearPendingRecovery();
        }

        const { data, error } = pending
          ? await supabase.auth.getSession()
          : initialSession;

        if (error) throw error;
        if (!active) return;

        setSession(data.session);
        setIsRecovering(false);
        setInitializationError(false);
      } catch {
        if (!active) return;

        setSession(null);
        setInitializationError(true);
      } finally {
        initializing = false;

        if (active) setIsReady(true);
      }
    }

    void initialize();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isReady,
      isAuthenticated: session !== null,
      isRecovering,
      initializationError,
      passwordResetCompleted,
      setPasswordResetCompleted,
      dismissRecovery: () => {
        if (!session) setIsRecovering(false);
      },
    }),
    [session, isReady, isRecovering, initializationError, passwordResetCompleted]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
