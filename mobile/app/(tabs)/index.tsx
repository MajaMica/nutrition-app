import { useState, useEffect } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProfile } from "../../hooks/useProfile";
import { calculateDailyCalories } from "../../lib/calories";
import { useMealPlan } from "../../hooks/useMealPlan";
import { supabase } from "../../lib/supabase";
import { apiGetAuth, apiGet } from "../../lib/api";
import i18n from "../../locales";
import DailyGoalCard from "../../components/home/DailyGoalCard";
import NutritionAICard from "../../components/home/NutritionAICard";
import TodayPlanCard from "../../components/home/TodayPlanCard";

import type { Recipe } from "../../types/recipe";
import InspirationSection from "../../components/home/InspirationSection";
import CustomRecipeCard from "../../components/home/CustomRecipeCard";
import NutritionLibraryCard from "../../components/home/NutritionLibraryCard";

export default function HomeScreen() {
  const [userName, setUserName] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile, loading: profileLoading } = useProfile();
  const {
    plan,
    totals: nutritionTotals,
    loading: planLoading,
  } = useMealPlan();

  const dailyGoal = calculateDailyCalories(profile);

  const t = (key: string) => i18n.t(key);

  useEffect(() => {
    loadUser();
    loadRecipes();
  }, []);

  async function loadUser() {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const name = (data.user.user_metadata?.name as string) || "Korisnik";
      setUserName(name.split(" ")[0]);
    }
  }

  async function loadRecipes() {
    try {
      setLoading(true);
      let data: Recipe[];
      try {
        data = await apiGetAuth<Recipe[]>("/recipes/suggestions");
        if (data.length < 20) {
          const allData = await apiGet<Recipe[]>("/recipes");
          const existingIds = new Set(data.map(r => r.id));
          const missing = allData.filter(r => !existingIds.has(r.id));
          data = [...data, ...missing];
        }
      } catch {
        data = await apiGet<Recipe[]>("/recipes");
      }
      setRecipes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const forYou = recipes.slice(0, 6);

  if (loading || profileLoading || planLoading || !plan || !nutritionTotals) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#B3FF47" size="large" />
        </View>
      </SafeAreaView>
    );
  }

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

        <DailyGoalCard
          dailyGoal={dailyGoal}
          calories={nutritionTotals.calories}
          protein={nutritionTotals.protein}
          carbs={nutritionTotals.carbs}
          fat={nutritionTotals.fat}
        />

        <NutritionAICard />

        <TodayPlanCard plan={plan} />

        <InspirationSection recipes={forYou} />

        <CustomRecipeCard />

        <NutritionLibraryCard />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}