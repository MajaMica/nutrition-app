import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import type { SelectedMeal } from "../../lib/mealPlan";
import AccentEdge from "../ui/AccentEdge";

type Props = {
  meal: SelectedMeal;
  onPress?: () => void;
  onRemove?: () => void;
};

export default function SelectedMealCard({
  meal,
  onPress,
  onRemove,
}: Props) {
  const { theme } = useTheme();
  const { language, t } = useTranslation();
  const palette = colors[theme];

  const title =
    language === "en" && meal.titleEn
      ? meal.titleEn
      : meal.title;

  return (
    <View className="mx-4 bg-surface border border-border rounded-3xl p-3 overflow-hidden">
      <AccentEdge />

      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={onPress}
          disabled={!onPress}
          accessibilityRole={onPress ? "button" : undefined}
          accessibilityLabel={title}
          className="flex-1 flex-row items-center gap-3"
        >
          {meal.image ? (
            <Image
              source={{ uri: meal.image }}
              className="w-16 h-16 rounded-xl"
              resizeMode="cover"
            />
          ) : (
            <View className="w-16 h-16 rounded-xl bg-background items-center justify-center">
              <Ionicons
                name="restaurant-outline"
                size={24}
                color={palette.textSecondary}
              />
            </View>
          )}

          <View className="flex-1 gap-1">
            <Text
              className="text-text text-sm font-semibold"
              numberOfLines={2}
            >
              {title}
            </Text>

            <View className="flex-row items-center gap-1">
              <Ionicons
                name="flame-outline"
                size={14}
                color={palette.primary}
              />
              <Text className="text-primary text-xs font-semibold">
                {Math.round(meal.calories)} kcal
              </Text>
            </View>
          </View>
        </Pressable>

        {onRemove && (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={t("plan.removeMeal")}
          className="w-10 h-10 rounded-full bg-background items-center justify-center"
        >
          <Ionicons
            name="close-outline"
            size={21}
            color={palette.textSecondary}
          />
        </Pressable>
        )}
      </View>
    </View>
  );
}
