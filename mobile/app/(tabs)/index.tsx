import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useProfile } from "../../hooks/useProfile";
import { useSupportUnread } from "../../hooks/useSupportUnread";
import { useTheme } from "../../contexts/ThemeContext";
import { calculateDailyCalories } from "../../lib/calories";
import { useMealPlan } from "../../hooks/useMealPlan";
import { apiGetAuth } from "../../lib/api";
import {
  parseFeatureKeys,
  SUPPORT_MESSAGES_FEATURE,
} from "../../lib/features";
import i18n from "../../locales";
import { colors } from "../../theme/tokens";
import DailyGoalCard from "../../components/home/DailyGoalCard";
import BetaNotice from "../../components/home/BetaNotice";
import NutritionAICard from "../../components/home/NutritionAICard";
import ConsultationCard from "../../components/home/ConsultationCard";
import TodayPlanCard from "../../components/home/TodayPlanCard";

import type { Recipe } from "../../types/recipe";
import InspirationSection from "../../components/home/InspirationSection";
import CustomRecipeCard from "../../components/home/CustomRecipeCard";
import NutritionLibraryCard from "../../components/home/NutritionLibraryCard";

export default function HomeScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile, loading: profileLoading } = useProfile();
  const { theme } = useTheme();
  const palette = colors[theme];
  const userName = profile?.name?.trim() || "";
  const canMessage = profile
    ? parseFeatureKeys(profile.features).includes(SUPPORT_MESSAGES_FEATURE)
    : false;
  const unreadMessages = useSupportUnread(canMessage);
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
        <View className="px-4 pt-4 pb-3 flex-row items-start justify-between gap-3">
          <View className="flex-1 min-w-0">
            <Text className="text-textSecondary text-sm mb-1">
              {t("home.greeting")}
            </Text>
            <Text
              className="text-text text-3xl font-bold"
              numberOfLines={1}
            >
              {userName || "..."} 👋
            </Text>
          </View>

          {canMessage && (
            <Pressable
              onPress={() => router.push("/account/messages")}
              accessibilityRole="button"
              accessibilityLabel={
                unreadMessages > 0
                  ? `${t("support.title")}, ${unreadMessages}`
                  : t("support.title")
              }
              className="w-11 h-11 rounded-2xl bg-surface border border-border items-center justify-center mt-1"
            >
              <Ionicons
                name="chatbubbles-outline"
                size={21}
                color={palette.primary}
              />
              {unreadMessages > 0 && (
                <View className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary items-center justify-center">
                  <Text className="text-[10px] font-bold text-background">
                    {unreadMessages > 99 ? "99+" : unreadMessages}
                  </Text>
                </View>
              )}
            </Pressable>
          )}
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
        <ConsultationCard />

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
