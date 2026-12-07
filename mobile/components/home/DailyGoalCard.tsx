import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, spacing, radius } from "../../theme/tokens";
import NutritionRing from "../ui/NutritionRing";
import AccentEdge from "../ui/AccentEdge";

type DailyGoalCardProps = {
  dailyGoal: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export default function DailyGoalCard({
  dailyGoal,
  calories,
  protein,
  carbs,
  fat,
}: DailyGoalCardProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const isDark = theme === "dark";

  const percentage =
    dailyGoal > 0 ? (calories / dailyGoal) * 100 : 0;

  const remaining = Math.max(0, dailyGoal - calories);
  const exceeded = Math.max(0, calories - dailyGoal);

  const macros = [
    {
      label: t("home.nutrition.protein"),
      value: protein,
      color: palette.primary,
    },
    {
      label: t("home.nutrition.carbs"),
      value: carbs,
      color: isDark ? "#E9BA73" : "#99651F",
    },
    {
      label: t("home.nutrition.fat"),
      value: fat,
      color: isDark ? "#B4A4FF" : "#7863B5",
    },
  ];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <AccentEdge />

      <View style={styles.header}>
        <View style={styles.summary}>
          <Text
            style={[styles.label, { color: palette.textSecondary }]}
          >
            {t("home.nutrition.eyebrow")}
          </Text>

          <Text style={[styles.calories, { color: palette.text }]}>
            {calories}{" "}
            <Text
              style={[styles.goal, { color: palette.textSecondary }]}
            >
              / {dailyGoal} kcal
            </Text>
          </Text>

          <Text style={[styles.remaining, { color: palette.primary }]}>
            {exceeded > 0
              ? `${exceeded} kcal ${t("home.nutrition.aboveTarget")}`
              : `${remaining} kcal ${t("home.nutrition.toTarget")}`}
          </Text>
        </View>

        <NutritionRing value={percentage} size={88} />
      </View>

      <View
        style={[styles.divider, { backgroundColor: palette.border }]}
      />

      <View style={styles.macros}>
        {macros.map((macro) => (
          <View key={macro.label} style={styles.macro}>
            <View style={styles.macroLabel}>
              <View
                style={[styles.dot, { backgroundColor: macro.color }]}
              />
              <Text
                style={[
                  styles.macroName,
                  { color: palette.textSecondary },
                ]}
              >
                {macro.label}
              </Text>
            </View>

            <Text style={[styles.macroValue, { color: palette.text }]}>
              {macro.value}{" "}
              <Text
                style={[styles.unit, { color: palette.textSecondary }]}
              >
                g
              </Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  summary: {
    flex: 1,
    gap: spacing.sm,
  },
  label: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
  },
  calories: {
    fontSize: 30,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  goal: {
    fontSize: 14,
    fontWeight: "400",
  },
  remaining: {
    fontSize: 12,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
  },
  macros: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  macro: {
    flex: 1,
    gap: spacing.sm,
  },
  macroLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  macroName: {
    fontSize: 11,
  },
  macroValue: {
    fontSize: 22,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontSize: 12,
    fontWeight: "400",
  },
});
