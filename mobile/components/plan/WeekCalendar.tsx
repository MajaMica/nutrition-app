import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import { isSameDay, isPastDay } from "../../lib/mealPlan";

type Props = {
  days: Date[];
  selectedDate: Date;
  onSelect: (date: Date) => void;
  disablePast?: boolean;
};

const labels = {
  sr: ["Pon", "Uto", "Sre", "Čet", "Pet", "Sub", "Ned"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

export default function WeekCalendar({
  days,
  selectedDate,
  onSelect,
  disablePast = false,
}: Props) {
  const { theme } = useTheme();
  const { language } = useTranslation();
  const palette = colors[theme];
  const dayLabels = language === "en" ? labels.en : labels.sr;

  return (
    <View className="flex-row px-4 mb-4 gap-1.5">
      {days.map((day) => {
        const index = (day.getDay() + 6) % 7;
        const past = isPastDay(day);
        const disabled = disablePast && past;
        const active = isSameDay(day, selectedDate);
        const today = isSameDay(day, new Date());

        const textColor = active
          ? theme === "dark" ? "#0D0D0D" : "#FFFFFF"
          : past ? palette.textSecondary : palette.text;

        return (
          <Pressable
            key={day.toISOString()}
            onPress={() => onSelect(day)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ selected: active, disabled }}
            accessibilityLabel={`${dayLabels[index]} ${day.getDate()}`}
            style={{
              flex: 1,
              minWidth: 0,
              height: 64,
              opacity: disabled ? 0.35 : past && !active ? 0.65 : 1,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: active
                ? palette.primary
                : palette.border,
              backgroundColor: active
                ? palette.primary
                : palette.surface,
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            <Text
              style={{
                color: textColor,
                fontSize: 10,
                fontWeight: "500",
              }}
            >
              {dayLabels[index]}
            </Text>

            <Text
              style={{
                color: textColor,
                fontSize: 17,
                fontWeight: "700",
              }}
            >
              {day.getDate()}
            </Text>

            <View style={{ height: 10, justifyContent: "center" }}>
              {past ? (
                <Ionicons
                  name="lock-closed-outline"
                  size={9}
                  color={textColor}
                />
              ) : (
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: today
                      ? active ? textColor : palette.primary
                      : "transparent",
                  }}
                />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
