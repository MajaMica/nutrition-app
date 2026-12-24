import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { apiGetAuth, apiPut } from "../../lib/api";
import {
  type NotificationCategory,
  type NotificationPreferences,
} from "../../lib/push";
import { usePushNotifications } from "../../contexts/PushNotificationsContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";

const categoryItems: {
  key: NotificationCategory;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: "support", icon: "chatbubbles-outline" },
  { key: "consultation", icon: "headset-outline" },
];

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const {
    permissionStatus,
    isRegistered,
    busy,
    error,
    enableNotifications,
    refreshPermission,
  } = usePushNotifications();
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [preferencesError, setPreferencesError] = useState(false);
  const [preferencesAttempt, setPreferencesAttempt] = useState(0);
  const [savingCategory, setSavingCategory] =
    useState<NotificationCategory | null>(null);
  const [saveError, setSaveError] = useState(false);
  const buttonTextColor = theme === "dark" ? palette.background : "#FFFFFF";
  const pushEnabled = permissionStatus === "granted" && isRegistered;
  const statusLabel = pushEnabled
    ? t("notifications.statusOn")
    : permissionStatus === "undetermined" ||
        permissionStatus === "denied" ||
        (permissionStatus === "granted" && !isRegistered)
      ? t("notifications.statusOff")
      : null;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      void refreshPermission();
      setPreferencesLoading(true);
      setPreferencesError(false);
      setSaveError(false);

      async function load() {
        try {
          const data = await apiGetAuth<NotificationPreferences>(
            "/notifications/preferences"
          );
          if (!active) return;
          setPreferences(data);
        } catch {
          if (!active) return;
          setPreferencesError(true);
        } finally {
          if (active) setPreferencesLoading(false);
        }
      }

      void load();

      return () => {
        active = false;
      };
    }, [refreshPermission, preferencesAttempt])
  );

  async function handleToggle(
    category: NotificationCategory,
    enabled: boolean
  ) {
    if (!preferences || savingCategory) return;

    const previous = preferences;

    setPreferences({ ...preferences, [category]: enabled });
    setSavingCategory(category);
    setSaveError(false);

    try {
      const updated = await apiPut<NotificationPreferences>(
        "/notifications/preferences",
        { category, enabled }
      );
      setPreferences(updated);
    } catch {
      setPreferences(previous);
      setSaveError(true);
    } finally {
      setSavingCategory(null);
    }
  }

  function renderPermissionAction() {
    if (permissionStatus === "loading") {
      return (
        <View className="flex-row items-center justify-center gap-2 rounded-2xl py-4">
          <ActivityIndicator color={palette.primary} size="small" />
        </View>
      );
    }

    if (permissionStatus === "unavailable") {
      return (
        <View
          className="flex-row items-start gap-2 rounded-2xl border px-4 py-3"
          style={{
            borderColor: palette.border,
            backgroundColor: palette.background,
          }}
        >
          <Ionicons
            name="notifications-off-outline"
            size={18}
            color={palette.textSecondary}
          />
          <Text className="flex-1 text-textSecondary text-xs leading-5">
            {t("notifications.unavailable")}
          </Text>
        </View>
      );
    }

    if (permissionStatus === "denied") {
      return (
        <>
          <Text className="text-textSecondary text-xs leading-5 mb-3">
            {t("notifications.permissionDenied")}
          </Text>
          <Pressable
            onPress={() => void Linking.openSettings()}
            accessibilityRole="button"
            className="flex-row items-center justify-center gap-2 rounded-2xl py-4 border"
            style={{
              borderColor: palette.border,
              backgroundColor: palette.background,
            }}
          >
            <Ionicons
              name="settings-outline"
              size={19}
              color={palette.primary}
            />
            <Text
              className="font-semibold text-sm"
              style={{ color: palette.primary }}
            >
              {t("notifications.openSettings")}
            </Text>
          </Pressable>
        </>
      );
    }

    if (permissionStatus === "granted" && isRegistered) {
      return (
        <View
          className="flex-row items-center justify-center gap-2 rounded-2xl py-4 border"
          style={{
            borderColor: `${palette.primary}30`,
            backgroundColor: `${palette.primary}14`,
          }}
        >
          <Ionicons
            name="checkmark-circle"
            size={19}
            color={palette.primary}
          />
          <Text
            className="font-semibold text-sm"
            style={{ color: palette.primary }}
          >
            {t("notifications.enabled")}
          </Text>
        </View>
      );
    }

    return (
      <>
        {error && (
          <Text className="text-red-500 text-xs leading-5 mb-3">
            {t("notifications.registerError")}
          </Text>
        )}

        <Pressable
          onPress={() => void enableNotifications()}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          className="flex-row items-center justify-center gap-2 rounded-2xl py-4"
          style={{
            backgroundColor: palette.primary,
            opacity: busy ? 0.6 : 1,
          }}
        >
          {busy ? (
            <ActivityIndicator color={buttonTextColor} size="small" />
          ) : (
            <Ionicons
              name="notifications-outline"
              size={19}
              color={buttonTextColor}
            />
          )}

          <Text
            className="font-semibold text-sm"
            style={{ color: buttonTextColor }}
          >
            {busy
              ? t("notifications.connecting")
              : permissionStatus === "granted"
                ? t("notifications.connect")
                : t("notifications.enable")}
          </Text>
        </Pressable>
      </>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AccountHeader title={t("account.notificationsTitle")} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-surface border border-border rounded-3xl p-5 mb-7">
          <View className="flex-row items-start justify-between mb-5">
            <View
              className="w-14 h-14 rounded-2xl items-center justify-center"
              style={{ backgroundColor: `${palette.primary}15` }}
            >
              <Ionicons
                name="notifications-outline"
                size={28}
                color={palette.primary}
              />
            </View>

            {statusLabel && (
              <View
                className="px-3 py-1.5 rounded-full border"
                style={{
                  backgroundColor: pushEnabled
                    ? `${palette.primary}08`
                    : palette.background,
                  borderColor: pushEnabled
                    ? `${palette.primary}25`
                    : palette.border,
                }}
              >
                <Text
                  className="text-xs font-medium"
                  style={{
                    color: pushEnabled
                      ? palette.primary
                      : palette.textSecondary,
                  }}
                >
                  {statusLabel}
                </Text>
              </View>
            )}
          </View>

          <Text className="text-text text-2xl font-bold mb-2">
            {t("notifications.title")}
          </Text>

          <Text className="text-textSecondary text-sm leading-6 mb-5">
            {t("notifications.description")}
          </Text>

          {renderPermissionAction()}
        </View>

        <Text className="text-textSecondary text-xs font-semibold uppercase tracking-widest mb-3 px-1">
          {t("notifications.types")}
        </Text>

        {preferencesError ? (
          <View className="bg-surface border border-border rounded-3xl p-5 items-center gap-3">
            <Text className="text-textSecondary text-sm text-center">
              {t("notifications.preferencesError")}
            </Text>
            <Pressable
              onPress={() => setPreferencesAttempt((value) => value + 1)}
              accessibilityRole="button"
              className="px-2 py-1"
            >
              <Text className="text-primary text-sm font-semibold">
                {t("account.retry")}
              </Text>
            </Pressable>
          </View>
        ) : !preferences ? (
          <View className="bg-surface border border-border rounded-3xl p-6 items-center">
            <ActivityIndicator color={palette.primary} size="small" />
          </View>
        ) : (
          <View className="bg-surface border border-border rounded-3xl overflow-hidden">
            {categoryItems.map((item, index) => (
              <View key={item.key}>
                {index > 0 && <View className="h-px bg-border mx-4" />}

                <View className="flex-row items-center gap-3 px-4 py-4">
                  <View
                    className="w-11 h-11 rounded-2xl items-center justify-center"
                    style={{ backgroundColor: `${palette.primary}10` }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={21}
                      color={palette.primary}
                    />
                  </View>

                  <View className="flex-1">
                    <Text className="text-text text-sm font-semibold">
                      {t(`notifications.${item.key}`)}
                    </Text>
                    <Text className="text-textSecondary text-xs leading-5 mt-1">
                      {t(`notifications.${item.key}Desc`)}
                    </Text>
                  </View>

                  {savingCategory === item.key ? (
                    <ActivityIndicator color={palette.primary} size="small" />
                  ) : (
                    <Switch
                      value={preferences[item.key]}
                      onValueChange={(value) =>
                        void handleToggle(item.key, value)
                      }
                      disabled={
                        savingCategory !== null || preferencesLoading
                      }
                      accessibilityLabel={t(`notifications.${item.key}`)}
                      trackColor={{
                        false: palette.border,
                        true: palette.primary,
                      }}
                      thumbColor={palette.textSecondary}
                    />
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {saveError && (
          <Text className="text-red-500 text-xs mt-3 px-1">
            {t("notifications.saveError")}
          </Text>
        )}

        <View className="flex-row items-start gap-2 mt-5 px-2">
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={palette.textSecondary}
          />

          <Text className="flex-1 text-textSecondary text-xs leading-5">
            {t("notifications.info")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
