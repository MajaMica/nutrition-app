import { useState, useRef } from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { signOut } from "../../lib/auth";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { useAccountProfile } from "../../hooks/useAccountProfile";
import { SUPPORT_MESSAGES_FEATURE } from "../../lib/features";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileSection from "../../components/profile/ProfileSection";
import LogoutButton from "../../components/profile/LogoutButton";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import type { ProfileMenuItemData } from "../../components/profile/ProfileMenuItem";

export default function ProfileScreen() {
  const { user, loading, error } = useAccountProfile();
  const { t, language } = useTranslation();
  const { theme } = useTheme();

  const [logoutVisible, setLogoutVisible] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const logoutRef = useRef(false);

  async function handleLogout() {
    if (logoutRef.current) return;

    logoutRef.current = true;
    setLogoutVisible(false);
    setLoggingOut(true);
    setLogoutError(false);

    try {
      await signOut();
      router.replace("/auth/login");
    } catch {
      setLogoutError(true);
    } finally {
      logoutRef.current = false;
      setLoggingOut(false);
    }
  }

  const supportItems: ProfileMenuItemData[] = user?.features.includes(
    SUPPORT_MESSAGES_FEATURE
  )
    ? [
        {
          id: "messages",
          label: t("profile.messages"),
          icon: "chatbubbles-outline",
          onPress: () => router.push("/account/messages"),
        },
      ]
    : [];

  const accountItems: ProfileMenuItemData[] = [
    ...supportItems,
    {
      id: "consultations",
      label: t("profile.consultations"),
      icon: "headset-outline",
      onPress: () => router.push("/account/consultations"),
    },
    {
      id: "personal",
      label: t("profile.personalInfo"),
      icon: "person-outline",
      onPress: () => router.push("/account/personal"),
    },
    {
      id: "preferences",
      label: t("profile.preferences"),
      icon: "options-outline",
      onPress: () => router.push("/account/preferences"),
    },
    {
      id: "security",
      label: t("account.security.title"),
      icon: "shield-checkmark-outline",
      onPress: () => router.push("/account/security"),
    },
    {
      id: "notifications",
      label: t("profile.notifications"),
      icon: "notifications-outline",
      onPress: () => router.push("/account/notifications"),
    },
  ];

  const appItems: ProfileMenuItemData[] = [
    {
      id: "language",
      label: t("profile.language"),
      icon: "globe-outline",
      value: language === "sr" ? "Srpski" : "English",
      onPress: () => router.push("/account/language"),
    },
    {
      id: "theme",
      label: t("profile.theme"),
      icon: theme === "dark" ? "moon-outline" : "sunny-outline",
      value: t(
        theme === "dark"
          ? "profile.themeDark"
          : "profile.themeLight"
      ),
      onPress: () => router.push("/account/theme"),
    },
    {
      id: "about",
      label: t("profile.about"),
      icon: "information-circle-outline",
      onPress: () => router.push("/account/about"),
    },
  ];

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top"]}
    >
      <View className="px-4 pt-4 pb-5">
        <Text className="text-text text-2xl font-bold">
          {t("profile.title")}
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <ProfileHeader
          user={user}
          loading={loading}
          error={error}
        />

        <ProfileSection
          title={t("profile.account")}
          items={accountItems}
        />

        <ProfileSection
          title={t("profile.appSettings")}
          items={appItems}
        />

        <LogoutButton
          loading={loggingOut}
          onPress={() => {
            setLogoutError(false);
            setLogoutVisible(true);
          }}
        />

        {logoutError && (
          <Text
            accessibilityRole="alert"
            className="mx-4 mb-4 text-red-500 text-sm text-center"
          >
            {t("profile.logoutError")}
          </Text>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={logoutVisible}
        title={t("profile.logoutTitle")}
        description={t("profile.logoutDescription")}
        confirmLabel={t("profile.logout")}
        cancelLabel={t("common.cancel")}
        variant="default"
        onConfirm={handleLogout}
        onCancel={() => setLogoutVisible(false)}
      />
    </SafeAreaView>
  );
}
