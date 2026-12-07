import { useCallback, useEffect, useRef, useState } from "react";
import {
  router,
  useLocalSearchParams,
  useIsFocused,
} from "expo-router";
import { ScrollView } from "react-native";
import { MealType, isSameDay } from "../lib/mealPlan";

type Target = MealType | "top";

const mealTypes: MealType[] = [
  "dorucak",
  "uzina",
  "rucak",
  "vecera",
];

export function useMealNavigation(
  selectedDate: Date,
  setSelectedDate: (date: Date) => void,
  ready: boolean
) {
  const { day, meal } = useLocalSearchParams<{
    day?: string;
    meal?: string;
  }>();

  const focused = useIsFocused();
  const scrollRef = useRef<ScrollView>(null);
  const positions = useRef<Partial<Record<MealType, number>>>({});
  const [target, setTarget] = useState<Target | null>(null);
  const [targetDate, setTargetDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!focused || !day) return;

    let date: Date;

    if (day === "today") {
      date = new Date();
    } else {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;

      const [year, month, dayOfMonth] = day.split("-").map(Number);
      date = new Date(year, month - 1, dayOfMonth);

      if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== dayOfMonth
      ) return;
    }

    date.setHours(0, 0, 0, 0);
    setTargetDate(date);

    setTarget(
      mealTypes.find((type) => type === meal) ?? "top"
    );

    if (!isSameDay(selectedDate, date)) {
      positions.current = {};
      setSelectedDate(date);
    }

    router.setParams({
      day: undefined,
      meal: undefined,
    });
  }, [focused, day, meal, selectedDate, setSelectedDate]);

  const scrollToTarget = useCallback(() => {
    if (
      !focused ||
      !ready ||
      !target ||
      !targetDate ||
      !isSameDay(selectedDate, targetDate) ||
      !scrollRef.current
    ) return;

    const y =
      target === "top" ? 0 : positions.current[target];

    if (y === undefined) return;

    scrollRef.current.scrollTo({
      y: Math.max(0, y - 8),
      animated: true,
    });

    setTarget(null);
    setTargetDate(null);
  }, [focused, ready, target, targetDate, selectedDate]);

  useEffect(() => {
    scrollToTarget();
  }, [scrollToTarget]);

  const registerMeal = useCallback(
    (type: MealType, y: number) => {
      positions.current[type] = y;
      scrollToTarget();
    },
    [scrollToTarget]
  );

  const resetPositions = useCallback(() => {
    positions.current = {};
  }, []);

  const cancelNavigation = useCallback(() => {
    setTarget(null);
    setTargetDate(null);
  }, []);

  return {
    scrollRef,
    registerMeal,
    resetPositions,
    cancelNavigation,
    scrollToTarget,
  };
}
