import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  loadPlan,
  setMeal,
  getDateKey,
  calculateTotal,
  countSelected,
  DailyPlan,
  MealType,
  SelectedMeal,
} from "../lib/mealPlan";

export function useMealPlan(date: Date = new Date()) {
  const dateKey = getDateKey(date);

  const timestamp = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ).getTime();

  const [snapshot, setSnapshot] = useState<{
    key: string;
    plan: DailyPlan;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      loadPlan(new Date(timestamp)).then((plan) => {
        if (active) {
          setSnapshot({ key: dateKey, plan });
        }
      });

      return () => {
        active = false;
      };
    }, [dateKey, timestamp])
  );

  const updateMeal = useCallback(
    async (type: MealType, meal: SelectedMeal | null) => {
      const updated = await setMeal(
        type,
        meal,
        new Date(timestamp)
      );

      setSnapshot({ key: dateKey, plan: updated });

      return updated;
    },
    [dateKey, timestamp]
  );

  const plan =
    snapshot?.key === dateKey ? snapshot.plan : null;

  return {
    plan,
    loading: plan === null,
    totals: plan ? calculateTotal(plan) : null,
    selectedCount: plan ? countSelected(plan) : 0,
    updateMeal,
  };
}
