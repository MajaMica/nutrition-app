import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { createUserStorage } from "../../lib/userStorage";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../hooks/useProfile";
import { calculateDailyCalories } from "../../lib/calories";
import { apiGetAuth, apiGet } from "../../lib/api";
import {
  isPastDay,
  MealType,
  SelectedMeal,
} from "../../lib/mealPlan";
import MealCard from "../../components/MealCard";
import MealSectionHeader from "../../components/plan/MealSectionHeader";
import SelectedMealCard from "../../components/plan/SelectedMealCard";
import PlanCalendar from "../../components/plan/PlanCalendar";
import PlanSummaryCard from "../../components/plan/PlanSummaryCard";
import CustomRecipeCard from "../../components/home/CustomRecipeCard";
import { useTranslation } from "../../hooks/useTranslation";
import { useMealPlan } from "../../hooks/useMealPlan";
import { useMealNavigation } from "../../hooks/useMealNavigation";

type Recipe = {
  id: string;
  title: string;
  titleEn: string | null;
  image: string | null;
  mealType: string;
  mealTypes: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const MEAL_TYPES: { id: MealType; labelKey: string }[] = [
  { id: "dorucak", labelKey: "plan.breakfast" },
  { id: "uzina", labelKey: "plan.snack" },
  { id: "rucak", labelKey: "plan.lunch" },
  { id: "vecera", labelKey: "plan.dinner" },
];


export default function PlanScreen() {
  const { user } = useAuth();
  const userStorage = createUserStorage(user?.id);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [indexes, setIndexes] = useState<Record<MealType, number>>({
    dorucak: 0,
    uzina: 0,
    rucak: 0,
    vecera: 0,
  });
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [userTier, setUserTier] = useState("diamond");

  const {
    plan,
    totals,
    selectedCount,
    loading: planLoading,
    updateMeal,
  } = useMealPlan(selectedDate);

  const {
    scrollRef,
    registerMeal,
    resetPositions,
    cancelNavigation,
    scrollToTarget,
  } = useMealNavigation(
    selectedDate,
    setSelectedDate,
    !loading && !planLoading
  );

  useFocusEffect(
    useCallback(() => {
      loadAll();
      loadTier();
    }, [])
  );

  async function loadTier() {
    const tier = await userStorage.getItem("@user_tier");
    setUserTier(tier || "diamond");
  }

  const { profile } = useProfile();
  const { language, t } = useTranslation();

  const readOnly = isPastDay(selectedDate);
  const dailyGoal = calculateDailyCalories(profile);

  useEffect(() => {
    resetPositions();
    setIndexes({ dorucak: 0, uzina: 0, rucak: 0, vecera: 0 });
  }, [selectedDate, resetPositions]);

  async function loadAll() {
    try {
      setLoading(true);
      let data: Recipe[];
      try {
        data = await apiGetAuth<Recipe[]>("/recipes/suggestions");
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

function getRecipesForMeal(mealType: MealType): Recipe[] {
  const selectedIds = MEAL_TYPES.map((m) => plan?.[m.id]?.id).filter(Boolean);
  return recipes.filter((r) => {
    if (selectedIds.includes(r.id)) return false;

    if (Array.isArray(r.mealTypes) && r.mealTypes.length > 0) {
      return r.mealTypes.some((t) => t.toLowerCase() === mealType);
    }

    return r.mealType && r.mealType.toLowerCase() === mealType;
  });
}

  async function handleSelect(mealType: MealType, recipe: Recipe) {
    if (isPastDay(selectedDate)) return;
    if (userTier === "free" && selectedCount >= 1) {
      router.push("/paywall");
      return;
    }
    const meal: SelectedMeal = {
      id: recipe.id,
      title: recipe.title,
      titleEn: recipe.titleEn,
      image: recipe.image,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
    };
    await updateMeal(mealType, meal);
  }

  async function handleRemove(mealType: MealType) {
    if (isPastDay(selectedDate)) return;
    await updateMeal(mealType, null);
  }

  function handleSkip(mealType: MealType, total: number) {
    setIndexes((prev) => ({
      ...prev,
      [mealType]: Math.min(prev[mealType] + 1, Math.max(total - 1, 0)),
    }));
  }

  if (loading || planLoading || !plan || !totals) {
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
      <View className="pt-4 pb-2 px-4">
        <Text className="text-text text-2xl font-bold">
          {t("plan.title")}
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToTarget}
        onScrollBeginDrag={cancelNavigation}
      >
        <PlanCalendar
          selectedDate={selectedDate}
          onSelect={(day) => {
            cancelNavigation();
            setSelectedDate(day);
          }}
        />

        {readOnly && (
          <View className="mx-4 mb-4 rounded-xl bg-surface border border-border px-4 py-3">
            <Text className="text-textSecondary text-xs font-medium">
              {t("plan.historyReadOnly")}
            </Text>
          </View>
        )}

        <PlanSummaryCard
          calories={totals.calories}
          dailyGoal={dailyGoal}
          selectedCount={selectedCount}
        />

        {MEAL_TYPES.map((mealType) => {
          const mealRecipes = getRecipesForMeal(mealType.id);
          const selected = plan[mealType.id];
          const currentIndex =
            indexes[mealType.id] % Math.max(mealRecipes.length, 1);
          const currentRecipe = mealRecipes[currentIndex];

          return (
            <View
              key={mealType.id}
              className="mb-6"
              onLayout={(event) =>
                registerMeal(
                  mealType.id,
                  event.nativeEvent.layout.y
                )
              }
            >
              <MealSectionHeader
                mealType={mealType.id}
                labelKey={mealType.labelKey}
                selected={Boolean(selected)}
              />

              {selected ? (
                <SelectedMealCard
                  meal={selected}
                  onPress={
                    selected.id.startsWith("custom_")
                      ? undefined
                      : () => router.push(`/recipe/${selected.id}`)
                  }
                  onRemove={readOnly ? undefined : () => handleRemove(mealType.id)}
                />
              ) : readOnly || !currentRecipe ? (
                <View className="mx-4 bg-surface rounded-2xl p-4 items-center border border-border">
                  <Text className="text-textSecondary text-sm text-center">
                    {t(readOnly ? "plan.noSavedMeal" : "plan.empty")}
                  </Text>
                </View>
              ) : (
                <View className="mx-4">
                  <MealCard
                    recipe={currentRecipe}
                    language={language}
                    hasNext={mealRecipes.length > 1}
                    currentIndex={currentIndex}
                    totalCount={mealRecipes.length}
                    onSelect={() => handleSelect(mealType.id, currentRecipe)}
                    onSkip={() =>
                      handleSkip(mealType.id, mealRecipes.length)
                    }
                    onPress={() =>
                      router.push(`/recipe/${currentRecipe.id}`)
                    }
                    labels={{
                      select: t("plan.select"),
                      skip: t("plan.skip"),
                    }}
                  />
                </View>
              )}
            </View>
          );
        })}

        {readOnly ? null : selectedCount === 4 ? (
          <View className="mx-4 mb-4 bg-primary/10 border border-primary rounded-3xl p-6 items-center">
            <Text className="text-4xl mb-3">🏆</Text>
            <Text className="text-primary text-lg font-bold text-center mb-1">
              {language === "en" ? "Your menu is complete!" : "Tvoj meni je kompletan!"}
            </Text>
            <Text className="text-textSecondary text-sm text-center">
              {language === "en" ? "All meals are selected. Enjoy the flavors!" : "Svi obroci su izabrani. Uživaj u ukusima!"}
            </Text>
          </View>
        ) : (
          <CustomRecipeCard />
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}