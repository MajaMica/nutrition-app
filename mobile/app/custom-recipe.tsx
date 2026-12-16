import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { createUserStorage } from "../lib/userStorage";
import { useAuth } from "../contexts/AuthContext";
import { apiGet } from "../lib/api";
import { setMeal, loadPlan, type MealType } from "../lib/mealPlan";
import { openPlannedMeal } from "../lib/mealNavigation";
import SearchField from "../components/ui/SearchField";
import FoodCategoryFilter from "../components/foods/FoodCategoryFilter";
import { useTranslation } from "../hooks/useTranslation";
import NutritionSummary from "../components/custom-recipe/NutritionSummary";
import AddToPlanSheet from "../components/plan/AddToPlanSheet";
import ConfirmDialog from "../components/ui/ConfirmDialog";

type Food = {
  id: string;
  name: string;
  nameEn: string | null;
  icon: string | null;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
};

type CustomIngredient = {
  food: Food;
  amount: number;
};

export default function CustomRecipeScreen() {
  const { user } = useAuth();
  const userStorage = createUserStorage(user?.id);
  const [allFoods, setAllFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [ingredients, setIngredients] = useState<CustomIngredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [userTier, setUserTier] = useState("diamond");

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedMealType, setSelectedMealType] = useState<MealType>("rucak");
  
  const [overwriteWarningVisible, setOverwriteWarningVisible] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);

  const { language, t } = useTranslation();
  const { foodId, grams } = useLocalSearchParams();


  const hasAddedInitialFood = useRef(false);

  useEffect(() => {
    async function loadData() {
      try {
        const tier = await userStorage.getItem("@user_tier");
        setUserTier(tier || "diamond");

        const data = await apiGet<Food[]>("/foods");
        setAllFoods(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (foodId && allFoods.length > 0 && !hasAddedInitialFood.current) {
      const foodToAdd = allFoods.find((f) => f.id === foodId);
      if (foodToAdd) {
        const parsedAmount = parseFloat(grams as string) || 100;
        
        setIngredients((prev) => {
          const existing = prev.find((i) => i.food.id === foodToAdd.id);
          if (existing) {
            return prev.map((i) =>
              i.food.id === foodToAdd.id ? { ...i, amount: i.amount + parsedAmount } : i
            );
          }
          return [...prev, { food: foodToAdd, amount: parsedAmount }];
        });

        hasAddedInitialFood.current = true;
      }
    }
  }, [foodId, allFoods, grams]);

  const addIngredient = (food: Food) => {
    const existing = ingredients.find((i) => i.food.id === food.id);
    if (existing) {
      setIngredients(
        ingredients.map((i) =>
          i.food.id === food.id ? { ...i, amount: i.amount + 100 } : i
        )
      );
    } else {
      setIngredients([...ingredients, { food, amount: 100 }]);
    }
    setSearch("");
    setSelectedCategory("all");
  };

  const updateAmount = (id: string, amountStr: string) => {
    const parsed = parseFloat(amountStr);
    const amount = isNaN(parsed) ? 0 : parsed;
    setIngredients(
      ingredients.map((i) => (i.food.id === id ? { ...i, amount } : i))
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter((i) => i.food.id !== id));
  };

  const totals = ingredients.reduce(
    (acc, item) => {
      const factor = item.amount / 100;
      acc.calories += item.food.calories * factor;
      acc.protein += item.food.protein * factor;
      acc.carbs += item.food.carbs * factor;
      acc.fat += item.food.fat * factor;
      acc.fiber += (item.food.fiber || 0) * factor;
      acc.sugar += (item.food.sugar || 0) * factor;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 }
  );

  const filteredFoods = allFoods.filter((f) => {
    const matchesCategory = selectedCategory === "all" || f.category === selectedCategory;
    
    if (!search && selectedCategory === "all") return false;

    const term = search.toLowerCase();
    const matchesSearch = !search || 
      f.name.toLowerCase().includes(term) || 
      (f.nameEn && f.nameEn.toLowerCase().includes(term));

    return matchesCategory && matchesSearch;
  }).slice(0, 15);

  async function handleSaveToPlan() {
    if (ingredients.length === 0 || savingRef.current) return;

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
      setOverwriteWarningVisible(false);
      setSaveError(true);
    } finally {
      savingRef.current = false;
    }
  }

  async function persistMeal() {
    const suffix = ingredients.length > 2 ? "..." : "";

    const titleSr = ingredients
      .slice(0, 2)
      .map((item) => item.food.name)
      .join(" i ") + suffix;

    const titleEn = ingredients
      .slice(0, 2)
      .map((item) => item.food.nameEn || item.food.name)
      .join(" and ") + suffix;

    const mealData = {
      id: `custom_${Date.now()}`,
      title: `Moj obrok (${titleSr})`,
      titleEn: `Custom Meal (${titleEn})`,
      image: null,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein * 10) / 10,
      carbs: Math.round(totals.carbs * 10) / 10,
      fat: Math.round(totals.fat * 10) / 10,
    };

    await setMeal(user?.id, selectedMealType, mealData, selectedDate, true);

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
      setModalVisible(false);
      setOverwriteWarningVisible(false);
      setSaveError(true);
    } finally {
      savingRef.current = false;
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#B3FF47" size="large" />
        </View>
      </SafeAreaView>
    );
  }
  
  if (userTier !== "diamond") {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <View className="px-4 pt-2 pb-3 flex-row items-center">
          <Pressable onPress={() => router.back()} className="w-12 h-12 items-center justify-center -ml-3">
            <Text className="text-text text-2xl">←</Text>
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-6xl mb-6">🔒</Text>
          <Text className="text-text text-2xl font-bold text-center mb-4">
            Ekskluzivna funkcija
          </Text>
          <Text className="text-textSecondary text-base text-center mb-8">
            Kreiranje sopstvenih recepata je dostupno samo za Diamond članove. Nadogradi nalog i sastavi svoj savršen obrok!
          </Text>
          <Pressable onPress={() => router.replace("/paywall")} className="bg-primary px-8 py-4 rounded-full">
            <Text className="text-background font-bold text-base">Nadogradi na Diamond</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="px-4 pt-2 pb-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="w-12 h-12 items-center justify-center -ml-3"
          >
            <Text className="text-text text-2xl">←</Text>
          </Pressable>
          <Text className="text-text text-lg font-bold flex-1 text-center pr-9">
            {t("home.customRecipeBtn")}
          </Text>
        </View>

        <SearchField
          value={search}
          onChange={setSearch}
          placeholderKey="foods.search"
        />

        <FoodCategoryFilter
          value={selectedCategory}
          onChange={setSelectedCategory}
        />

        {(search.length > 0 || selectedCategory !== "all") && (
          <View className="mx-4 bg-surface rounded-xl border border-border overflow-hidden mb-2 max-h-64">
            <ScrollView keyboardShouldPersistTaps="handled">
              {filteredFoods.length === 0 ? (
                <View className="p-4 items-center">
                  <Text className="text-textSecondary text-sm">{t("foods.noResults")}</Text>
                </View>
              ) : (
                filteredFoods.map((f) => (
                  <Pressable
                    key={f.id}
                    onPress={() => addIngredient(f)}
                    className="p-3 border-b border-border flex-row items-center gap-3"
                  >
                    <Text className="text-xl">{f.icon || "🍽️"}</Text>
                    <Text className="text-text text-sm flex-1">
                      {language === "en" && f.nameEn ? f.nameEn : f.name}
                    </Text>
                    <Text className="text-primary text-xs font-bold">+ Dodaj</Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        )}

        <ScrollView className="flex-1 px-4" keyboardShouldPersistTaps="handled">
          {ingredients.length === 0 && search.length === 0 && selectedCategory === "all" ? (
            <View className="items-center justify-center mt-12">
              <Text className="text-6xl mb-4">🥣</Text>
              <Text className="text-textSecondary text-base text-center px-6">
                {language === "en"
                  ? "Search for ingredients above or select a category to build your custom meal."
                  : "Pretraži namirnice iznad ili izaberi kategoriju kako bi sastavio svoj obrok."}
              </Text>
            </View>
          ) : (
            <View className="gap-3 pb-4">
              {ingredients.map((item) => (
                <View
                  key={item.food.id}
                  className="bg-surface rounded-2xl p-3 flex-row items-center gap-3 border border-border"
                >
                  <Text className="text-2xl">{item.food.icon || "🍽️"}</Text>
                  <View className="flex-1">
                    <Text className="text-text text-sm font-bold mb-1" numberOfLines={1}>
                      {language === "en" && item.food.nameEn ? item.food.nameEn : item.food.name}
                    </Text>
                    <Text className="text-textSecondary text-xs">
                      {Math.round((item.food.calories * item.amount) / 100)} kcal
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <TextInput
                      value={item.amount === 0 ? "" : item.amount.toString()}
                      onChangeText={(val) => updateAmount(item.food.id, val)}
                      keyboardType="numeric"
                      className="bg-background border border-border rounded-lg w-16 py-2 text-center text-text font-bold"
                    />
                    <Text className="text-textSecondary text-sm">g</Text>
                  </View>
                  <Pressable
                    onPress={() => removeIngredient(item.food.id)}
                    className="w-8 h-8 items-center justify-center"
                  >
                    <Text className="text-red-400 text-lg">✕</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <NutritionSummary
          totals={totals}
          disabled={ingredients.length === 0}
          onSave={() => setModalVisible(true)}
        />
      </KeyboardAvoidingView>

      <AddToPlanSheet
        visible={modalVisible && !overwriteWarningVisible}
        selectedDate={selectedDate}
        selectedMealType={selectedMealType}
        onDateChange={setSelectedDate}
        onMealChange={setSelectedMealType}
        onClose={() => setModalVisible(false)}
        onConfirm={handleSaveToPlan}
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