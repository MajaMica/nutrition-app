import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { requireOptionalNativeModule } from "expo-modules-core";
import type {
  NotificationPermissionsStatus,
  NotificationResponse,
} from "expo-notifications";
import { apiDelete, apiPost } from "./api";

type NotificationsModule = typeof import("expo-notifications");

export type PushLanguage = "sr" | "en";

export type PushPermissionStatus =
  | "loading"
  | "granted"
  | "denied"
  | "undetermined"
  | "unavailable";

export type NotificationCategory = "support" | "consultation";

export type NotificationPreferences = Record<NotificationCategory, boolean>;

const PUSH_TOKEN_STORAGE_KEY = "@chef_nemanja_push_token";
const CONSULTATION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let notificationsModule: NotificationsModule | null = null;
let notificationsLoad: Promise<NotificationsModule | null> | null = null;

export function isPushAvailable(): boolean {
  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    return false;
  }

  return (
    requireOptionalNativeModule<Record<string, unknown>>(
      "ExpoPushTokenManager"
    ) !== null
  );
}

async function loadNotificationsModule(): Promise<NotificationsModule | null> {
  if (!isPushAvailable()) return null;
  if (notificationsModule) return notificationsModule;

  if (!notificationsLoad) {
    notificationsLoad = import("expo-notifications")
      .then((module) => {
        module.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        notificationsModule = module;
        return module;
      })
      .catch((error: unknown) => {
        notificationsLoad = null;
        throw error;
      });
  }

  return notificationsLoad;
}

export async function getPushPermissionStatus(): Promise<PushPermissionStatus> {
  const Notifications = await loadNotificationsModule();

  if (!Notifications) return "unavailable";

  return mapPermissionStatus(
    await Notifications.getPermissionsAsync(),
    Notifications
  );
}

export async function requestPushPermission(): Promise<PushPermissionStatus> {
  const Notifications = await loadNotificationsModule();

  if (!Notifications) return "unavailable";

  let permission = await Notifications.getPermissionsAsync();

  if (!isPermissionGranted(permission, Notifications) && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }

  return mapPermissionStatus(permission, Notifications);
}

export async function ensureNotificationChannel(
  language: PushLanguage
): Promise<void> {
  if (Platform.OS !== "android") return;

  const Notifications = await loadNotificationsModule();

  if (!Notifications) return;

  await Notifications.setNotificationChannelAsync("default", {
    name: language === "en" ? "Notifications" : "Obaveštenja",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default",
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#B3FF47",
  });
}

export async function getExpoPushToken(): Promise<string> {
  const Notifications = await loadNotificationsModule();

  if (!Notifications) {
    throw new Error("Push notifications are unavailable");
  }

  const projectId = getProjectId();

  if (!projectId) {
    throw new Error("Push notifications are not configured");
  }

  const token = await Notifications.getExpoPushTokenAsync({ projectId });

  return token.data;
}

export async function registerPushDevice(
  token: string,
  language: PushLanguage
): Promise<void> {
  const platform =
    Platform.OS === "ios" || Platform.OS === "android" ? Platform.OS : null;

  if (!platform) {
    throw new Error("Push notifications are unavailable");
  }

  await apiPost("/notifications/devices", {
    token,
    platform,
    language,
  });
  await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, token);
}

export async function unregisterStoredPushDevice(): Promise<void> {
  const token = await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY);

  if (!token) return;

  await apiDelete(`/notifications/devices/${encodeURIComponent(token)}`);
  await AsyncStorage.removeItem(PUSH_TOKEN_STORAGE_KEY);
}

export async function subscribeToNotificationResponses(
  onRoute: (route: string) => void
): Promise<() => void> {
  const Notifications = await loadNotificationsModule();

  if (!Notifications) return () => {};

  const client = Notifications;

  function handleResponse(response: NotificationResponse) {
    client.clearLastNotificationResponse();

    if (response.actionIdentifier !== client.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }

    const route = notificationRouteFromData(
      response.notification.request.content.data
    );

    if (route) onRoute(route);
  }

  const subscription =
    client.addNotificationResponseReceivedListener(handleResponse);
  const lastResponse = client.getLastNotificationResponse();

  if (lastResponse) handleResponse(lastResponse);

  return () => subscription.remove();
}

export function notificationRouteFromData(data: unknown): string | null {
  if (!isRecord(data)) return null;

  if (data.type === "support") {
    return "/account/messages";
  }

  if (
    data.type === "consultation" &&
    typeof data.consultationId === "string" &&
    CONSULTATION_ID_PATTERN.test(data.consultationId)
  ) {
    return `/account/consultations/${data.consultationId}`;
  }

  return null;
}

function mapPermissionStatus(
  permission: NotificationPermissionsStatus,
  Notifications: NotificationsModule
): PushPermissionStatus {
  if (isPermissionGranted(permission, Notifications)) return "granted";
  if (permission.canAskAgain) return "undetermined";
  return "denied";
}

function isPermissionGranted(
  permission: NotificationPermissionsStatus,
  Notifications: NotificationsModule
): boolean {
  return (
    permission.granted ||
    permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    permission.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getProjectId(): string | null {
  const easProjectId = Constants.easConfig?.projectId;

  if (easProjectId) return easProjectId;

  const extra = Constants.expoConfig?.extra;

  if (isRecord(extra) && isRecord(extra.eas)) {
    const projectId = extra.eas.projectId;

    if (typeof projectId === "string" && projectId.length > 0) {
      return projectId;
    }
  }

  return null;
}
