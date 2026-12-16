import { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, Image, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { createUserStorage } from "../../lib/userStorage";
import { useAuth } from "../../contexts/AuthContext";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import { Ionicons } from "@expo/vector-icons";
import RecipeDetailHeader from "../../components/recipes/RecipeDetailHeader";
import RecipeNutritionCard from "../../components/recipes/RecipeNutritionCard";
import RecipeIngredients from "../../components/recipes/RecipeIngredients";
import RecipeInstructions from "../../components/recipes/RecipeInstructions";
import RecipeActionBar from "../../components/recipes/RecipeActionBar";
import { apiGet } from "../../lib/api";
import { setMeal, loadPlan, type MealType } from "../../lib/mealPlan";
import { openPlannedMeal } from "../../lib/mealNavigation";
import AddToPlanSheet from "../../components/plan/AddToPlanSheet";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

type Food = {
  id: string;
  name: string;
  nameEn: string | null;
  icon: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Ingredient = {
  id: string;
  amount: number;
  unit: string;
  food: Food;
};

type Step = {
  id: string;
  order: number;
  text: string;
  textEn: string | null;
};

type Recipe = {
  id: string;
  title: string;
  titleEn: string | null;
  description: string | null;
  descriptionEn: string | null;
  image: string | null;
  mealType: string;
  dietType: string | null;
  difficulty: string | null;
  prepTime: number | null;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  salt: number | null;
  saturatedFat: number | null;
  sugar: number | null;
  isPremium: boolean;
  ingredients: Ingredient[];
  steps: Step[];
};

const MEAL_TYPE_KEYS: Record<string, string> = {
  dorucak: "plan.breakfast",
  rucak: "plan.lunch",
  vecera: "plan.dinner",
  uzina: "plan.snack",
  breakfast: "plan.breakfast",
  lunch: "plan.lunch",
  dinner: "plan.dinner",
  snack: "plan.snack",
};

const DIFFICULTY_KEYS: Record<string, string> = {
  lako: "recipe.difficultyEasy",
  srednje: "recipe.difficultyMedium",
  tesko: "recipe.difficultyHard",
};

function isValidImageUrl(url: string | null): boolean {
  if (!url) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}

export default function RecipeDetailScreen() {
  const { user } = useAuth();
  const userStorage = createUserStorage(user?.id);
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [servings, setServings] = useState(1);

  const [isFavorite, setIsFavorite] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedMealType, setSelectedMealType] = useState<MealType>("rucak");
  const [addedMessage, setAddedMessage] = useState<string | null>(null);
  const [overwriteWarningVisible, setOverwriteWarningVisible] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);

  const { language, t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  

  useEffect(() => {
    loadRecipe();
    checkFavorite();
  }, [id]);

  async function loadRecipe() {
    try {
      setLoading(true);
      const data = await apiGet<Recipe>(`/recipes/${id}`);
      setRecipe(data);
      setServings(data.servings || 1);
      
      const initialMeal = data.mealType?.toLowerCase();
      if (["dorucak", "uzina", "rucak", "vecera"].includes(initialMeal)) {
        setSelectedMealType(initialMeal as MealType);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function checkFavorite() {
    try {
      const raw = await userStorage.getItem("favorite_recipes");
      if (raw) {
        const favorites = JSON.parse(raw) as string[];
        setIsFavorite(favorites.includes(String(id)));
      }
    } catch {}
  }

  async function toggleFavorite() {
    try {
      const raw = await userStorage.getItem("favorite_recipes");
      let favorites = raw ? (JSON.parse(raw) as string[]) : [];
      
      if (favorites.includes(String(id))) {
        favorites = favorites.filter((fId) => fId !== String(id));
        setIsFavorite(false);
      } else {
        favorites.push(String(id));
        setIsFavorite(true);
      }
      
      await userStorage.setItem("favorite_recipes", JSON.stringify(favorites));
    } catch {}
  }

  async function handleAddToPlan() {
    if (!recipe || savingRef.current) return;

    savingRef.current = true;

    try {
      const currentPlan = await loadPlan(user?.id, selectedDate, true);

      if (currentPlan[selectedMealType]) {
        setOverwriteWarningVisible(true);
        return;
      }

      await persistMeal();
    } catch {
      setModalVisible(false);
      setSaveError(true);
    } finally {
      savingRef.current = false;
    }
  }

  async function persistMeal() {
    if (!recipe) return;

    const ratio = servings / (recipe.servings || 1);

    const meal = {
      id: recipe.id,
      title: recipe.title,
      titleEn: recipe.titleEn,
      image: recipe.image,
      servings,
      calories: recipe.calories * ratio,
      protein: recipe.protein * ratio,
      carbs: recipe.carbs * ratio,
      fat: recipe.fat * ratio,
    };

    await setMeal(user?.id, selectedMealType, meal, selectedDate, true);

    setAddedMessage(
      `${t("recipe.addedFor")} ${t(MEAL_TYPE_KEYS[selectedMealType])}`
    );

    setModalVisible(false);
    setOverwriteWarningVisible(false);
    openPlannedMeal(selectedDate, selectedMealType);
  }

  async function confirmOverwrite() {
    if (savingRef.current) return;

    savingRef.current = true;

    try {
      await persistMeal();
    } catch {
      setOverwriteWarningVisible(false);
      setModalVisible(false);
      setSaveError(true);
    } finally {
      savingRef.current = false;
    }
  }

  function getMealTypeLabel(mealType: string): string {
    const key = MEAL_TYPE_KEYS[mealType.toLowerCase()];
    return key ? t(key) : mealType;
  }

  function getDifficultyLabel(difficulty: string): string {
    const key = DIFFICULTY_KEYS[difficulty.toLowerCase()];
    return key ? t(key) : difficulty;
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={palette.primary} size="large" />
          <Text className="text-textSecondary text-sm mt-4">
            {t("common.loading")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !recipe) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <View className="px-4 pt-2 pb-3 flex-row items-center">
          <Pressable
            onPress={() => router.canGoBack() ? router.back() : router.replace("/recipes")}
            className="w-12 h-12 items-center justify-center"
          >
            <Ionicons name="arrow-back-outline" size={22} color={palette.text} />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={36} color={palette.textSecondary} />
          <Text className="text-textSecondary text-base text-center">
            {error || t("recipe.notFound")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const servingsRatio = servings / (recipe.servings || 1);
  const totalCalories = recipe.calories * servingsRatio;
  const totalProtein = recipe.protein * servingsRatio;
  const totalCarbs = recipe.carbs * servingsRatio;
  const totalFat = recipe.fat * servingsRatio;
  const totalFiber = recipe.fiber == null ? null : recipe.fiber * servingsRatio;
  const totalSalt = recipe.salt == null ? null : recipe.salt * servingsRatio;
  const totalSaturatedFat = recipe.saturatedFat == null ? null : recipe.saturatedFat * servingsRatio;
  const totalSugar = recipe.sugar == null ? null : recipe.sugar * servingsRatio;

  const displayTitle =
    language === "en" && recipe.titleEn ? recipe.titleEn : recipe.title;
  const displayDescription =
    language === "en" && recipe.descriptionEn
      ? recipe.descriptionEn
      : recipe.description;


  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <RecipeDetailHeader
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View
          className="mx-4 rounded-2xl overflow-hidden bg-surface"
          style={{ aspectRatio: 4 / 3 }}
        >
          {recipe.image && isValidImageUrl(recipe.image) ? (
            <Image
              source={{ uri: recipe.image }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Ionicons
                name="restaurant-outline"
                size={48}
                color={palette.textSecondary}
              />
            </View>
          )}
        </View>

        <View className="px-4 pt-5 pb-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-text text-2xl font-bold flex-1 mr-2">
              {displayTitle}
            </Text>
            {recipe.isPremium && (
              <Ionicons name="star" size={20} color={palette.primary} />
            )}
          </View>
        </View>

        {displayDescription && (
          <View className="px-4 pt-1 pb-3">
            <Text className="text-textSecondary text-base leading-6">
              {displayDescription}
            </Text>
          </View>
        )}

        <View className="px-4 pt-3 pb-3 flex-row flex-wrap gap-2">
          <View className="bg-surface rounded-full px-3 py-1.5 border border-border">
            <Text className="text-textSecondary text-xs">
              {getMealTypeLabel(recipe.mealType)}
            </Text>
          </View>
          {recipe.prepTime != null && (
            <View className="bg-surface rounded-full px-3 py-1.5 border border-border">
              <Text className="text-textSecondary text-xs">
                ⏱ {recipe.prepTime} min
              </Text>
            </View>
          )}
          {!!recipe.difficulty && (
            <View className="bg-surface rounded-full px-3 py-1.5 border border-border">
              <Text className="text-textSecondary text-xs">
                {getDifficultyLabel(recipe.difficulty)}
              </Text>
            </View>
          )}
          {!!recipe.dietType && (
            <View className="bg-surface rounded-full px-3 py-1.5 border border-border">
              <Text className="text-textSecondary text-xs">
                {recipe.dietType}
              </Text>
            </View>
          )}
        </View>

        <RecipeNutritionCard
          values={{
            calories: totalCalories,
            protein: totalProtein,
            carbs: totalCarbs,
            fat: totalFat,
            fiber: totalFiber,
            sugar: totalSugar,
            salt: totalSalt,
            saturatedFat: totalSaturatedFat,
          }}
          servings={servings}
          onServingsChange={(value) => {
            setServings(value);
            setAddedMessage(null);
          }}
        />

        <RecipeIngredients
          ingredients={recipe.ingredients}
          servingsRatio={servingsRatio}
        />

        <RecipeInstructions steps={recipe.steps ?? []} />

        <View className="h-4" />
      </ScrollView>

      <RecipeActionBar
        addedMessage={addedMessage}
        onAdd={() => {
          setAddedMessage(null);
          setModalVisible(true);
        }}
      />

      <AddToPlanSheet
        visible={modalVisible && !overwriteWarningVisible}
        selectedDate={selectedDate}
        selectedMealType={selectedMealType}
        onDateChange={setSelectedDate}
        onMealChange={setSelectedMealType}
        onClose={() => setModalVisible(false)}
        onConfirm={handleAddToPlan}
      />

      <ConfirmDialog
        visible={overwriteWarningVisible}
        title={t("plan.overwriteTitle")}
        description={t("plan.overwriteDesc")}
        confirmLabel={t("plan.overwriteBtn")}
        cancelLabel={t("common.cancel")}
        variant="warning"
        onConfirm={confirmOverwrite}
        onCancel={() => setOverwriteWarningVisible(false)}
      />

      <ConfirmDialog
        visible={saveError}
        title={t("recipe.saveErrorTitle")}
        description={t("recipe.saveErrorDesc")}
        confirmLabel={t("recipes.retry")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          setSaveError(false);
          setModalVisible(true);
        }}
        onCancel={() => setSaveError(false)}
      />
    </SafeAreaView>
  );
}