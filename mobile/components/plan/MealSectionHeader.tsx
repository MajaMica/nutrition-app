import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import type { MealType } from "../../lib/mealPlan";

type Props = {
  mealType: MealType;
  labelKey: string;
  selected: boolean;
};

const icons = {
  dorucak: "sunny-outline",
  uzina: "nutrition-outline",
  rucak: "restaurant-outline",
  vecera: "moon-outline",
} as const;

export default function MealSectionHeader({
  mealType,
  labelKey,
  selected,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  return (
    <View className="px-4 pb-3">
      <View className="flex-row items-center gap-3">
        <View
          className="w-9 h-9 rounded-xl items-center justify-center"
          style={{ backgroundColor: `${palette.primary}12` }}
        >
          <Ionicons
            name={icons[mealType]}
            size={20}
            color={palette.primary}
          />
        </View>

        <Text className="text-text text-lg font-bold">
          {t(labelKey)}
        </Text>

        {selected && (
          <View className="ml-auto flex-row items-center gap-1">
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color={palette.primary}
            />
            <Text className="text-primary text-xs font-semibold">
              {t("plan.selected")}
            </Text>
          </View>
        )}
      </View>

      <View className="flex-row items-center mt-3">
        <View
          style={{
            width: 24,
            height: 1,
            backgroundColor: palette.primary,
            opacity: 0.65,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: palette.border,
          }}
        />
      </View>
    </View>
  );
}
