import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  title: string;
};

export default function AccountHeader({ title }: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  return (
    <View className="px-4 pt-2 pb-4 flex-row items-center gap-3">
      <Pressable
        onPress={() =>
          router.canGoBack()
            ? router.back()
            : router.replace("/profile")
        }
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        className="w-11 h-11 rounded-2xl bg-surface border border-border items-center justify-center"
      >
        <Ionicons
          name="arrow-back-outline"
          size={22}
          color={palette.text}
        />
      </Pressable>

      <Text
        className="flex-1 text-text text-base font-semibold text-center"
        numberOfLines={2}
      >
        {title}
      </Text>

      <View className="w-11" />
    </View>
  );
}
