import { View, Text } from "react-native";
import { useTranslation } from "../../hooks/useTranslation";
import NutritionRing from "../ui/NutritionRing";

type Props = {
  calories: number;
  dailyGoal: number;
  selectedCount: number;
};

export default function PlanSummaryCard({
  calories,
  dailyGoal,
  selectedCount,
}: Props) {
  const { t } = useTranslation();

  const remaining = dailyGoal - calories;
  const percentage =
    dailyGoal > 0 ? (calories / dailyGoal) * 100 : 0;

  return (
    <View className="mx-4 mb-5 bg-surface rounded-3xl p-4 border border-border">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-textSecondary text-xs mb-1">
            {t("plan.dailyGoal")}
          </Text>

          <Text className="text-text text-3xl font-bold">
            {calories}
          </Text>

          <Text className="text-textSecondary text-sm mt-1">
            / {dailyGoal} kcal
          </Text>
        </View>

        <NutritionRing
          value={percentage}
          size={76}
          strokeWidth={5}
        />
      </View>

      <View className="border-t border-border mt-4 pt-3 flex-row justify-between">
        <View>
          <Text className="text-textSecondary text-xs mb-1">
            {remaining >= 0
              ? t("plan.remaining")
              : t("plan.exceeded")}
          </Text>

          <Text
            className={`text-sm font-bold ${
              remaining >= 0 ? "text-primary" : "text-red-400"
            }`}
          >
            {Math.abs(remaining)} kcal
          </Text>
        </View>

        <View className="items-end">
          <Text className="text-textSecondary text-xs mb-1">
            {t("plan.selected")}
          </Text>

          <Text className="text-text text-sm font-bold">
            {selectedCount} / 4
          </Text>
        </View>
      </View>
    </View>
  );
}
