import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function FoodDetailHeader() {
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="px-4 pt-2 pb-4 flex-row items-center justify-between">
      <Pressable
        onPress={() =>
          router.canGoBack()
            ? router.back()
            : router.replace("/foods")
        }
        accessibilityRole="button"
        accessibilityLabel={language === "en" ? "Back" : "Nazad"}
        className="w-11 h-11 rounded-2xl bg-surface border border-border items-center justify-center"
      >
        <Ionicons
          name="arrow-back-outline"
          size={22}
          color={palette.text}
        />
      </Pressable>

      <Text className="text-text text-base font-semibold">
        {t("food.title")}
      </Text>

      <View className="w-11" />
    </View>
  );
}
