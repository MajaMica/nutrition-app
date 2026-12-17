import { useState, useEffect } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProfile } from "../../hooks/useProfile";
import { calculateDailyCalories } from "../../lib/calories";
import { useMealPlan } from "../../hooks/useMealPlan";
import { apiGetAuth } from "../../lib/api";
import i18n from "../../locales";
import DailyGoalCard from "../../components/home/DailyGoalCard";
import BetaNotice from "../../components/home/BetaNotice";
import NutritionAICard from "../../components/home/NutritionAICard";
import TodayPlanCard from "../../components/home/TodayPlanCard";

import type { Recipe } from "../../types/recipe";
import InspirationSection from "../../components/home/InspirationSection";
import CustomRecipeCard from "../../components/home/CustomRecipeCard";
import NutritionLibraryCard from "../../components/home/NutritionLibraryCard";

export default function HomeScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile, loading: profileLoading } = useProfile();
  const userName = profile?.name?.trim() || "";
  const {
    plan,
    totals: nutritionTotals,
    loading: planLoading,
  } = useMealPlan();

  const dailyGoal = calculateDailyCalories(profile);

  const t = (key: string) => i18n.t(key);

  useEffect(() => {
    loadRecipes();
  }, []);

  async function loadRecipes() {
    try {
      setLoading(true);
      const data = await apiGetAuth<Recipe[]>("/recipes/suggestions");
      setRecipes(data.slice(0, 6));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const forYou = recipes.slice(0, 6);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 pt-4 pb-3">
          <Text className="text-textSecondary text-sm mb-1">
            {t("home.greeting")}
          </Text>
          <Text className="text-text text-3xl font-bold">
            {userName || "..."} 👋
          </Text>
        </View>

        <BetaNotice />

        {!profileLoading && !planLoading && nutritionTotals && (
          <DailyGoalCard
            dailyGoal={dailyGoal}
            calories={nutritionTotals.calories}
            protein={nutritionTotals.protein}
            carbs={nutritionTotals.carbs}
            fat={nutritionTotals.fat}
          />
        )}

        <NutritionAICard />

        {!planLoading && plan && (
          <TodayPlanCard plan={plan} />
        )}

        {loading ? (
          <View className="py-6 items-center">
            <ActivityIndicator color="#B3FF47" size="small" />
          </View>
        ) : forYou.length > 0 ? (
          <InspirationSection recipes={forYou} />
        ) : null}

        <CustomRecipeCard />

        <NutritionLibraryCard />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}