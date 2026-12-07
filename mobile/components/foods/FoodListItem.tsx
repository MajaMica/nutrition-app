import { memo } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import type { Food } from "../../types/food";

type Props = {
  food: Food;
};

function FoodListItem({ food }: Props) {
  const { theme } = useTheme();
  const { language } = useTranslation();
  const palette = colors[theme];

  const name =
    language === "en" && food.nameEn
      ? food.nameEn
      : food.name;

  return (
    <Pressable
      onPress={() => router.push(`/food/${food.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${food.calories} kcal / 100 g`}
      className="flex-row items-center gap-3 py-3"
    >
      <View className="w-12 h-12 bg-surface border border-border rounded-xl items-center justify-center">
        {food.icon ? (
          <Text className="text-2xl">{food.icon}</Text>
        ) : (
          <Ionicons
            name="nutrition-outline"
            size={23}
            color={palette.textSecondary}
          />
        )}
      </View>

      <View className="flex-1 gap-1">
        <Text
          className="text-text text-sm font-semibold"
          numberOfLines={2}
        >
          {name}
        </Text>

        <Text className="text-textSecondary text-xs">
          100 g
        </Text>
      </View>

      <View className="items-end gap-0.5">
        <Text className="text-primary text-base font-bold">
          {food.calories}
        </Text>
        <Text className="text-textSecondary text-xs">
          kcal
        </Text>
      </View>

      <Ionicons
        name="chevron-forward-outline"
        size={16}
        color={palette.textSecondary}
      />
    </Pressable>
  );
}

export default memo(FoodListItem);
