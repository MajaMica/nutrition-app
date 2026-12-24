import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

const DAYS_AHEAD = 14;
const FIRST_SLOT_MINUTES = 9 * 60;
const LAST_SLOT_MINUTES = 20 * 60;
const SLOT_STEP_MINUTES = 30;
const MIN_LEAD_MS = 15 * 60_000;

function buildSlots(day: Date): string[] {
  const slots: string[] = [];
  const threshold = Date.now() + MIN_LEAD_MS;

  for (
    let minutes = FIRST_SLOT_MINUTES;
    minutes <= LAST_SLOT_MINUTES;
    minutes += SLOT_STEP_MINUTES
  ) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const slot = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      hours,
      mins,
      0,
      0
    );

    if (slot.getTime() > threshold) {
      slots.push(
        `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
      );
    }
  }

  return slots;
}

function buildDays(): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: Date[] = [];

  for (let offset = 0; offset < DAYS_AHEAD; offset += 1) {
    const day = new Date(today);
    day.setDate(today.getDate() + offset);

    if (buildSlots(day).length > 0) {
      days.push(day);
    }
  }

  return days;
}

export default function SchedulePicker({
  onChange,
}: {
  onChange: (value: Date | null) => void;
}) {
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const locale = language === "en" ? "en-US" : "sr-RS";
  const [days] = useState(buildDays);
  const [dayIndex, setDayIndex] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const selectedDay = days[dayIndex] ?? null;
  const slots = selectedDay ? buildSlots(selectedDay) : [];

  function selectDay(index: number) {
    setDayIndex(index);
    setSlot(null);
    onChange(null);
  }

  function selectSlot(nextSlot: string) {
    if (!selectedDay) return;

    const [hours, minutes] = nextSlot.split(":").map(Number);

    setSlot(nextSlot);
    onChange(
      new Date(
        selectedDay.getFullYear(),
        selectedDay.getMonth(),
        selectedDay.getDate(),
        hours,
        minutes,
        0,
        0
      )
    );
  }

  if (days.length === 0) {
    return (
      <Text className="text-textSecondary text-sm">
        {t("consultations.noSlots")}
      </Text>
    );
  }

  return (
    <View className="gap-4">
      <View className="gap-2">
        <Text className="text-textSecondary text-xs font-medium">
          {t("consultations.dateLabel")}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {days.map((day, index) => {
            const selected = index === dayIndex;

            return (
              <Pressable
                key={day.toISOString()}
                onPress={() => selectDay(index)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={day.toLocaleDateString(locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                className="rounded-2xl border px-3 py-2 items-center"
                style={{
                  minWidth: 72,
                  borderColor: selected ? palette.primary : palette.border,
                  backgroundColor: selected
                    ? `${palette.primary}12`
                    : palette.surface,
                }}
              >
                <Text
                  className="text-xs"
                  style={{
                    color: selected
                      ? palette.primary
                      : palette.textSecondary,
                  }}
                >
                  {day.toLocaleDateString(locale, { weekday: "short" })}
                </Text>
                <Text
                  className="text-sm font-semibold mt-0.5"
                  style={{
                    color: selected ? palette.primary : palette.text,
                  }}
                >
                  {day.toLocaleDateString(locale, {
                    day: "2-digit",
                    month: "2-digit",
                  })}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View className="gap-2">
        <Text className="text-textSecondary text-xs font-medium">
          {t("consultations.timeLabel")}
        </Text>

        {slots.length === 0 ? (
          <Text className="text-textSecondary text-sm">
            {t("consultations.noSlots")}
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {slots.map((value) => {
              const selected = slot === value;

              return (
                <Pressable
                  key={value}
                  onPress={() => selectSlot(value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className="rounded-xl border px-3 py-2"
                  style={{
                    borderColor: selected ? palette.primary : palette.border,
                    backgroundColor: selected
                      ? `${palette.primary}12`
                      : palette.surface,
                  }}
                >
                  <Text
                    className="text-sm"
                    style={{
                      color: selected ? palette.primary : palette.text,
                    }}
                  >
                    {value}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
