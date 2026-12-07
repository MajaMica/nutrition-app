import { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "../ui/BottomSheet";
import WeekCalendar from "./WeekCalendar";
import MealTypeSelector from "./MealTypeSelector";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, spacing, radius } from "../../theme/tokens";
import { getPlanningDays, isPastDay, type MealType } from "../../lib/mealPlan";

type Props = {
  visible: boolean;
  selectedDate: Date;
  selectedMealType: MealType;
  onDateChange: (date: Date) => void;
  onMealChange: (meal: MealType) => void;
  onClose: () => void;
  onConfirm: () => void;
};

const mealLabels: Record<MealType, string> = {
  dorucak: "plan.breakfast",
  uzina: "plan.snack",
  rucak: "plan.lunch",
  vecera: "plan.dinner",
};

export default function AddToPlanSheet({
  visible,
  selectedDate,
  selectedMealType,
  onDateChange,
  onMealChange,
  onClose,
  onConfirm,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const days = getPlanningDays();
  const invalidDate =
    !Number.isFinite(selectedDate.getTime()) ||
    isPastDay(selectedDate);

  useEffect(() => {
    if (visible && invalidDate) {
      onDateChange(new Date());
    }
  }, [visible, invalidDate, onDateChange]);

  const buttonText = theme === "dark"
    ? "#0D0D0D"
    : "#FFFFFF";

  return (
    <BottomSheet
      visible={visible}
      title={t("recipe.addToPlan")}
      icon="calendar-outline"
      onClose={onClose}
    >
      <View style={styles.section}>
        <Text style={[styles.label, { color: palette.textSecondary }]}>
          {t("recipe.selectDay")}
        </Text>

        <View style={styles.calendar}>
          <WeekCalendar
            days={days}
            disablePast
            selectedDate={selectedDate}
            onSelect={onDateChange}
          />
        </View>
      </View>

      <View
        style={[
          styles.divider,
          { backgroundColor: palette.border },
        ]}
      />

      <View style={styles.section}>
        <Text style={[styles.label, { color: palette.textSecondary }]}>
          {t("recipe.selectMeal")}
        </Text>

        <MealTypeSelector
          value={selectedMealType}
          onChange={onMealChange}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={invalidDate}
        accessibilityState={{ disabled: invalidDate }}
        onPress={onConfirm}
        style={({ pressed }) => [
          styles.confirm,
          {
            backgroundColor: palette.primary,
            opacity: invalidDate ? 0.4 : pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons
          name="checkmark-outline"
          size={21}
          color={buttonText}
        />

        <Text style={[styles.confirmText, { color: buttonText }]}>
          {t("recipe.confirm")} · {t(mealLabels[selectedMealType])}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  calendar: {
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.lg,
  },
  divider: {
    height: 1,
  },
  confirm: {
    minHeight: 54,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  confirmText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
