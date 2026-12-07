import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function RecipesHeader() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="px-4 pt-4 pb-5 flex-row items-center gap-3">
      <View className="flex-1 gap-1">
        <Text
          className="text-primary font-semibold"
          style={{ fontSize: 9, letterSpacing: 1.5 }}
        >
          {t("recipes.eyebrow")}
        </Text>

        <Text className="text-text text-3xl font-bold">
          {t("recipes.title")}
        </Text>

        <Text className="text-textSecondary text-sm">
          {t("recipes.subtitle")}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("home.favorites")}
        onPress={() => router.push("/favorites")}
        className="w-12 h-12 rounded-2xl bg-surface border border-border items-center justify-center"
      >
        <Ionicons
          name="heart-outline"
          size={23}
          color={palette.primary}
        />
      </Pressable>
    </View>
  );
}
