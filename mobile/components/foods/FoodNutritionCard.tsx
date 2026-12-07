import { View, Text } from "react-native";
import { useTranslation } from "../../hooks/useTranslation";
import NutritionBreakdown from "../ui/NutritionBreakdown";
import type { FoodDetail } from "../../types/food";

type Props = {
  food: FoodDetail;
  grams: number | null;
};

export default function FoodNutritionCard({
  food,
  grams,
}: Props) {
  const { t } = useTranslation();
  const factor = (grams ?? 0) / 100;

  function scale(value: number | null): number | null {
    return value === null ? null : value * factor;
  }

  const values = {
    calories: food.calories * factor,
    protein: food.protein * factor,
    carbs: food.carbs * factor,
    fat: food.fat * factor,
    fiber: scale(food.fiber),
    sugar: scale(food.sugar),
    salt: scale(food.salt),
    saturatedFat: scale(food.saturatedFat),
  };

  return (
    <View className="mx-4 mb-4 p-4 bg-surface border border-border rounded-3xl gap-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-textSecondary text-sm font-medium">
          {t("food.nutrition")}
        </Text>

        <Text className="text-textSecondary text-xs">
          {grams === null ? "—" : `${grams} g`}
        </Text>
      </View>

      {grams !== null ? (
        <>
          <View className="flex-row items-baseline gap-2">
            <Text className="text-primary text-4xl font-bold">
              {Math.round(values.calories)}
            </Text>

            <Text className="text-textSecondary text-sm">
              kcal
            </Text>
          </View>

          <NutritionBreakdown values={values} />
        </>
      ) : (
        <View className="py-6 items-center">
          <Text className="text-textSecondary text-sm text-center">
            {t("food.invalidAmount")}
          </Text>
        </View>
      )}
    </View>
  );
}
