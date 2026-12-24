import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState } from "react-native";
import { router } from "expo-router";
import { useAuth } from "./AuthContext";
import { useLanguage } from "./LanguageContext";
import {
  ensureNotificationChannel,
  getExpoPushToken,
  getPushPermissionStatus,
  isPushAvailable,
  registerPushDevice,
  requestPushPermission,
  subscribeToNotificationResponses,
  type PushPermissionStatus,
} from "../lib/push";

type PushNotificationsContextValue = {
  permissionStatus: PushPermissionStatus;
  isRegistered: boolean;
  busy: boolean;
  error: "registration" | null;
  enableNotifications: () => Promise<boolean>;
  refreshPermission: () => Promise<void>;
};

const PushNotificationsContext =
  createContext<PushNotificationsContextValue | undefined>(undefined);

export function PushNotificationsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    isReady,
    isAuthenticated,
    isRecovering,
    initializationError,
    user,
  } = useAuth();
  const { language, isReady: languageReady } = useLanguage();
  const [permissionStatus, setPermissionStatus] =
    useState<PushPermissionStatus>("loading");
  const [isRegistered, setIsRegistered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"registration" | null>(null);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);
  const autoRegisterKeyRef = useRef<string | null>(null);
  const registeringRef = useRef(false);
  const userId = user?.id ?? null;

  const refreshPermission = useCallback(async () => {
    if (!isPushAvailable()) {
      setPermissionStatus("unavailable");
      return;
    }

    try {
      setPermissionStatus(await getPushPermissionStatus());
    } catch {
      setPermissionStatus("unavailable");
    }
  }, []);

  const registerForPush = useCallback(
    async (requestPermission: boolean): Promise<boolean> => {
      if (registeringRef.current || !userId || !languageReady) {
        return false;
      }

      if (!isPushAvailable()) {
        setPermissionStatus("unavailable");
        return false;
      }

      registeringRef.current = true;
      setBusy(true);
      setError(null);

      try {
        if (requestPermission) {
          await ensureNotificationChannel(language);
        }

        const status = requestPermission
          ? await requestPushPermission()
          : await getPushPermissionStatus();

        setPermissionStatus(status);

        if (status !== "granted") {
          return false;
        }

        if (!requestPermission) {
          await ensureNotificationChannel(language);
        }

        const token = await getExpoPushToken();
        await registerPushDevice(token, language);

        autoRegisterKeyRef.current = `${userId}:${language}`;
        setIsRegistered(true);
        return true;
      } catch {
        setError("registration");
        setIsRegistered(false);
        return false;
      } finally {
        registeringRef.current = false;
        setBusy(false);
      }
    },
    [userId, language, languageReady]
  );

  useEffect(() => {
    void refreshPermission();
  }, [refreshPermission]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void refreshPermission();
      }
    });

    return () => subscription.remove();
  }, [refreshPermission]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setIsRegistered(false);
      autoRegisterKeyRef.current = null;
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (permissionStatus !== "granted") {
      setIsRegistered(false);
      autoRegisterKeyRef.current = null;
    }
  }, [permissionStatus]);

  useEffect(() => {
    if (
      !isReady ||
      !isAuthenticated ||
      !userId ||
      !languageReady ||
      permissionStatus !== "granted"
    ) {
      return;
    }

    const key = `${userId}:${language}`;

    if (autoRegisterKeyRef.current === key) return;

    void registerForPush(false);
  }, [
    isReady,
    isAuthenticated,
    userId,
    languageReady,
    permissionStatus,
    language,
    registerForPush,
  ]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    void subscribeToNotificationResponses((route) => {
      if (active) setPendingRoute(route);
    })
      .then((cleanup) => {
        if (active) {
          unsubscribe = cleanup;
        } else {
          cleanup();
        }
      })
      .catch((subscriptionError: unknown) => {
        console.warn(
          "Notification listener failed",
          subscriptionError instanceof Error
            ? subscriptionError.name
            : "Unknown error"
        );
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (
      !pendingRoute ||
      !isReady ||
      !isAuthenticated ||
      isRecovering ||
      initializationError
    ) {
      return;
    }

    router.push(pendingRoute);
    setPendingRoute(null);
  }, [
    pendingRoute,
    isReady,
    isAuthenticated,
    isRecovering,
    initializationError,
  ]);

  const enableNotifications = useCallback(
    () => registerForPush(true),
    [registerForPush]
  );

  const value = useMemo<PushNotificationsContextValue>(
    () => ({
      permissionStatus,
      isRegistered,
      busy,
      error,
      enableNotifications,
      refreshPermission,
    }),
    [
      permissionStatus,
      isRegistered,
      busy,
      error,
      enableNotifications,
      refreshPermission,
    ]
  );

  return (
    <PushNotificationsContext.Provider value={value}>
      {children}
    </PushNotificationsContext.Provider>
  );
}

export function usePushNotifications() {
  const context = useContext(PushNotificationsContext);

  if (!context) {
    throw new Error(
      "usePushNotifications must be used within PushNotificationsProvider"
    );
  }

  return context;
}
