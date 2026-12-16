import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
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
  const { user } = useAuth();
  const userId = user?.id;
  const dateKey = `${userId ?? ""}:${getDateKey(date)}`;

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

      loadPlan(userId, new Date(timestamp)).then((plan) => {
        if (active) {
          setSnapshot({ key: dateKey, plan });
        }
      });

      return () => {
        active = false;
      };
    }, [userId, dateKey, timestamp])
  );

  const updateMeal = useCallback(
    async (type: MealType, meal: SelectedMeal | null) => {
      const updated = await setMeal(
        userId,
        type,
        meal,
        new Date(timestamp)
      );

      setSnapshot({ key: dateKey, plan: updated });

      return updated;
    },
    [userId, dateKey, timestamp]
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
