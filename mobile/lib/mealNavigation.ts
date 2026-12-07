import { router } from "expo-router";
import { getDateKey, type MealType } from "./mealPlan";

export function openPlannedMeal(date: Date, meal: MealType) {
  router.replace({
    pathname: "/plan",
    params: {
      day: getDateKey(date).replace("meal_plan_", ""),
      meal,
    },
  });
}
