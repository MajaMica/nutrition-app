import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import {
  getPlanCalendarDays,
  isPastDay,
} from "../../lib/mealPlan";
import WeekCalendar from "./WeekCalendar";

type Props = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
};

export default function PlanCalendar({
  selectedDate,
  onSelect,
}: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];

  const days = getPlanCalendarDays(selectedDate);
  const history = isPastDay(selectedDate);

  const formatter = new Intl.DateTimeFormat(
    language === "en" ? "en-GB" : "sr-Latn-RS",
    { day: "numeric", month: "short", year: "numeric" }
  );

  function movePeriod(direction: -1 | 1) {
    const date = new Date(days[0]);
    date.setDate(date.getDate() + direction * 7);
    onSelect(date);
  }

  return (
    <View>
      <View className="flex-row items-center justify-between mx-4 mb-3">
        <Pressable
          onPress={() => movePeriod(-1)}
          accessibilityRole="button"
          accessibilityLabel={t("plan.previousPeriod")}
          className="w-10 h-10 rounded-xl bg-surface border border-border items-center justify-center"
        >
          <Ionicons
            name="chevron-back"
            size={19}
            color={palette.text}
          />
        </Pressable>

        <View className="flex-1 items-center px-2 gap-1">
          <Text className="text-text text-xs font-semibold text-center">
            {formatter.format(days[0])} – {formatter.format(days[6])}
          </Text>

          <Text className="text-textSecondary text-xs">
            {t(history ? "plan.history" : "plan.planning")}
          </Text>
        </View>

        <Pressable
          onPress={() => movePeriod(1)}
          disabled={!history}
          accessibilityRole="button"
          accessibilityLabel={t("plan.nextPeriod")}
          accessibilityState={{ disabled: !history }}
          className="w-10 h-10 rounded-xl bg-surface border border-border items-center justify-center"
          style={{ opacity: history ? 1 : 0.35 }}
        >
          <Ionicons
            name="chevron-forward"
            size={19}
            color={palette.text}
          />
        </Pressable>
      </View>

      <WeekCalendar
        days={days}
        selectedDate={selectedDate}
        onSelect={onSelect}
      />
    </View>
  );
}
