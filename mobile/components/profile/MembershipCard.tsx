import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function MembershipCard() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <Pressable
      onPress={() => router.push("/account/subscription")}
      accessibilityRole="button"
      className="flex-row items-center gap-3 pt-4 border-t border-border"
    >
      <View
        className="w-10 h-10 rounded-xl items-center justify-center"
        style={{ backgroundColor: `${palette.primary}12` }}
      >
        <Ionicons
          name="diamond-outline"
          size={22}
          color={palette.primary}
        />
      </View>

      <View className="flex-1 gap-1">
        <Text className="text-text text-sm font-semibold">
          {t("profile.subscription")}
        </Text>

        <Text className="text-textSecondary text-xs">
          {t("profile.manageSubscription")}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward-outline"
        size={17}
        color={palette.textSecondary}
      />
    </Pressable>
  );
}
