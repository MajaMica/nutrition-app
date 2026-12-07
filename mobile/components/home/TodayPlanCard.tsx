import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, spacing, radius } from "../../theme/tokens";
import { DailyPlan, MealType, countSelected } from "../../lib/mealPlan";
import i18n from "../../locales";

type Props = {
  plan: DailyPlan;
};

const meals: {
  id: MealType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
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
];

export default function TodayPlanCard({ plan }: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];
  const isEn = language === "en";
  const selectedCount = countSelected(plan);

  function openPlan(meal?: MealType) {
    router.push({
      pathname: "/plan",
      params: meal
        ? { day: "today", meal }
        : { day: "today" },
    });
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: palette.text }]}>
          {t("home.todayPlan.title")}
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => openPlan()}
          hitSlop={8}
          style={styles.headerAction}
        >
          <Text style={[styles.link, { color: palette.primary }]}>
            {t("home.todayPlan.action")}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={14}
            color={palette.primary}
          />
        </Pressable>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.progressHeader}>
          <Text
            style={[
              styles.secondary,
              { color: palette.textSecondary },
            ]}
          >
            {t("home.todayPlan.selected")}
          </Text>

          <Text style={[styles.count, { color: palette.primary }]}>
            {selectedCount} / {meals.length}
          </Text>
        </View>

        <View
          style={styles.progress}
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: meals.length,
            now: selectedCount,
          }}
        >
          {meals.map((meal, index) => (
            <View
              key={meal.id}
              style={[
                styles.segment,
                {
                  backgroundColor:
                    index < selectedCount
                      ? palette.primary
                      : palette.border,
                },
              ]}
            />
          ))}
        </View>

        {meals.map((meal) => {
          const selected = plan[meal.id];

          const title = selected
            ? isEn && selected.titleEn
              ? selected.titleEn
              : selected.title
            : t("home.todayPlan.notSelected");

          return (
            <Pressable
              key={meal.id}
              accessibilityRole="button"
              accessibilityLabel={`${i18n.t(meal.label)}, ${title}`}
              onPress={() => openPlan(meal.id)}
              style={({ pressed }) => [
                styles.meal,
                {
                  borderTopColor: palette.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.icon,
                  {
                    backgroundColor: selected
                      ? `${palette.primary}18`
                      : palette.background,
                  },
                ]}
              >
                <Ionicons
                  name={meal.icon}
                  size={21}
                  color={
                    selected
                      ? palette.primary
                      : palette.textSecondary
                  }
                />
              </View>

              <View style={styles.content}>
                <Text
                  style={[
                    styles.mealTitle,
                    { color: palette.text },
                  ]}
                >
                  {i18n.t(meal.label)}
                </Text>

                <Text
                  numberOfLines={2}
                  style={[
                    styles.secondary,
                    { color: palette.textSecondary },
                  ]}
                >
                  {title}
                </Text>

                {selected && (
                  <Text
                    style={[
                      styles.calories,
                      { color: palette.primary },
                    ]}
                  >
                    {Math.round(selected.calories)} kcal
                  </Text>
                )}
              </View>

              <Ionicons
                name={
                  selected
                    ? "checkmark-circle-outline"
                    : "add-circle-outline"
                }
                size={22}
                color={palette.primary}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    flexShrink: 1,
  },
  headerAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  link: {
    fontSize: 12,
    fontWeight: "600",
  },
  card: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progress: {
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radius.full,
  },
  count: {
    fontSize: 13,
    fontWeight: "700",
  },
  meal: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    minHeight: 68,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  secondary: {
    fontSize: 12,
    lineHeight: 17,
  },
  calories: {
    fontSize: 11,
    fontWeight: "600",
  },
});
