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

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isReady: boolean;
  isAuthenticated: boolean;
  isRecovering: boolean;
  initializationError: boolean;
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
  const [initializationError, setInitializationError] =
    useState(false);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      receivedAuthEvent = true;

      setSession(nextSession);
      setInitializationError(false);
      setIsReady(true);

      if (event === "PASSWORD_RECOVERY") {
        setIsRecovering(true);
      }

      if (event === "SIGNED_OUT") {
        setIsRecovering(false);
      }
    });

    async function initialize() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!active || receivedAuthEvent) return;

        if (error) throw error;

        setSession(data.session);
      } catch {
        if (!active || receivedAuthEvent) return;

        setSession(null);
        setInitializationError(true);
      } finally {
        if (active) {
          setIsReady(true);
        }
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
    }),
    [session, isReady, isRecovering, initializationError]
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
