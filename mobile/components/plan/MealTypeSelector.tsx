import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, radius, spacing } from "../../theme/tokens";
import type { MealType } from "../../lib/mealPlan";

type Props = {
  value: MealType;
  onChange: (value: MealType) => void;
};

const meals = [
  {
    id: "dorucak",
    label: "plan.breakfast",
    icon: "sunny-outline",
  },
  {
    id: "uzina",
    label: "plan.snack",
    icon: "nutrition-outline",
  },
  {
    id: "rucak",
    label: "plan.lunch",
    icon: "restaurant-outline",
  },
  {
    id: "vecera",
    label: "plan.dinner",
    icon: "moon-outline",
  },
] as const;

export default function MealTypeSelector({
  value,
  onChange,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  return (
    <View style={styles.container}>
      {[meals.slice(0, 2), meals.slice(2)].map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((meal) => {
            const active = value === meal.id;

            return (
              <Pressable
                key={meal.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => onChange(meal.id)}
                style={[
                  styles.option,
                  {
                    backgroundColor: active
                      ? `${palette.primary}12`
                      : palette.background,
                    borderColor: active
                      ? palette.primary
                      : palette.border,
                  },
                ]}
              >
                <Ionicons
                  name={meal.icon}
                  size={19}
                  color={
                    active
                      ? palette.primary
                      : palette.textSecondary
                  }
                />

                <Text
                  style={[
                    styles.label,
                    {
                      color: active
                        ? palette.primary
                        : palette.text,
                    },
                  ]}
                >
                  {t(meal.label)}
                </Text>

                {active && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={palette.primary}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
});
