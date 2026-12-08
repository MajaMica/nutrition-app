import { View, Text, ScrollView, Pressable, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";

type NotificationItem = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const reminders: NotificationItem[] = [
  { key: "breakfast", icon: "sunny-outline" },
  { key: "lunch", icon: "restaurant-outline" },
  { key: "dinner", icon: "moon-outline" },
  { key: "planning", icon: "calendar-outline" },
];

const updates: NotificationItem[] = [
  { key: "recipes", icon: "restaurant-outline" },
  { key: "tips", icon: "chatbubble-ellipses-outline" },
  { key: "news", icon: "book-outline" },
];

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  const renderItem = (item: NotificationItem) => (
    <View
      key={item.key}
      className="flex-row items-center gap-3 px-4 py-4"
    >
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

      <Switch
        disabled
        value={false}
        accessibilityLabel={t(`notifications.${item.key}`)}
        trackColor={{
          false: palette.border,
          true: palette.primary,
        }}
        thumbColor={palette.textSecondary}
      />
    </View>
  );

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top", "bottom"]}
    >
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

            <View
              className="px-3 py-1.5 rounded-full border"
              style={{
                backgroundColor: `${palette.primary}08`,
                borderColor: `${palette.primary}25`,
              }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: palette.primary }}
              >
                {t("placeholder.comingSoon")}
              </Text>
            </View>
          </View>

          <Text className="text-text text-2xl font-bold mb-2">
            {t("notifications.title")}
          </Text>

          <Text className="text-textSecondary text-sm leading-6 mb-5">
            {t("notifications.description")}
          </Text>

          <Pressable
            disabled
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            className="flex-row items-center justify-center gap-2 rounded-2xl py-4"
            style={{
              backgroundColor: palette.primary,
              opacity: 0.6,
            }}
          >
            <Ionicons
              name="notifications-outline"
              size={19}
              color={theme === "dark" ? palette.background : "#FFFFFF"}
            />

            <Text
              className="font-semibold text-sm"
              style={{
                color: theme === "dark" ? palette.background : "#FFFFFF",
              }}
            >
              {t("notifications.enable")}
            </Text>
          </Pressable>
        </View>

        <Text className="text-textSecondary text-xs font-semibold uppercase tracking-widest mb-3 px-1">
          {t("notifications.reminders")}
        </Text>

        <View className="bg-surface border border-border rounded-3xl overflow-hidden mb-7">
          {reminders.map((item, index) => (
            <View key={item.key}>
              {index > 0 && (
                <View className="h-px bg-border mx-4" />
              )}
              {renderItem(item)}
            </View>
          ))}
        </View>

        <Text className="text-textSecondary text-xs font-semibold uppercase tracking-widest mb-3 px-1">
          {t("notifications.updates")}
        </Text>

        <View className="bg-surface border border-border rounded-3xl overflow-hidden">
          {updates.map((item, index) => (
            <View key={item.key}>
              {index > 0 && (
                <View className="h-px bg-border mx-4" />
              )}
              {renderItem(item)}
            </View>
          ))}
        </View>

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
