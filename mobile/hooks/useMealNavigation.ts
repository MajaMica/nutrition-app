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

  useEffect(() => {
    if (!focused || day !== "today") return;

    setTarget(
      mealTypes.find((type) => type === meal) ?? "top"
    );

    if (!isSameDay(selectedDate, new Date())) {
      positions.current = {};
      setSelectedDate(new Date());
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
      !isSameDay(selectedDate, new Date()) ||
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
  }, [focused, ready, target, selectedDate]);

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
  }, []);

  return {
    scrollRef,
    registerMeal,
    resetPositions,
    cancelNavigation,
    scrollToTarget,
  };
}
