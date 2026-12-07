import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import { apiGet } from "../../lib/api";
import { parseFoodAmount } from "../../lib/foodAmount";
import type { FoodDetail } from "../../types/food";
import FoodDetailHeader from "../../components/foods/FoodDetailHeader";
import FoodAmountSelector from "../../components/foods/FoodAmountSelector";
import FoodNutritionCard from "../../components/foods/FoodNutritionCard";

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  const [food, setFood] = useState<FoodDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [amount, setAmount] = useState("100");
  const [attempt, setAttempt] = useState(0);

  const grams = parseFoodAmount(amount);

  useEffect(() => {
    let active = true;

    async function loadFood() {
      setLoading(true);
      setError(false);
      setFood(null);

      try {
        if (!id) {
          throw new Error("MISSING_FOOD_ID");
        }

        const data = await apiGet<FoodDetail>(
          `/foods/${encodeURIComponent(id)}`
        );

        if (active) {
          setFood(data);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadFood();

    return () => {
      active = false;
    };
  }, [id, attempt]);

  useEffect(() => {
    setAmount("100");
  }, [id]);

  function addToMeal() {
    if (!food || grams === null) return;

    router.push({
      pathname: "/custom-recipe",
      params: {
        foodId: food.id,
        grams: String(grams),
      },
    });
  }

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FoodDetailHeader />

        {loading ? (
          <View className="flex-1 items-center justify-center gap-3">
            <ActivityIndicator
              color={palette.primary}
              size="large"
            />
            <Text className="text-textSecondary text-sm">
              {t("common.loading")}
            </Text>
          </View>
        ) : error || !food ? (
          <View className="flex-1 items-center justify-center px-8 gap-4">
            <Ionicons
              name="cloud-offline-outline"
              size={42}
              color={palette.textSecondary}
            />

            <Text className="text-text text-base font-semibold text-center">
              {t("food.loadError")}
            </Text>

            <Pressable
              onPress={() => setAttempt((value) => value + 1)}
              accessibilityRole="button"
              className="bg-primary/10 border border-primary rounded-xl px-6 py-3"
            >
              <Text className="text-primary text-sm font-semibold">
                {t("foods.retry")}
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              <View className="px-4 pt-2 pb-6 flex-row items-center gap-4">
                <View className="w-20 h-20 bg-surface border border-border rounded-3xl items-center justify-center">
                  {food.icon ? (
                    <Text className="text-4xl">{food.icon}</Text>
                  ) : (
                    <Ionicons
                      name="nutrition-outline"
                      size={34}
                      color={palette.primary}
                    />
                  )}
                </View>

                <FoodIdentity food={food} />
              </View>

              <FoodAmountSelector
                value={amount}
                onChange={setAmount}
              />

              <FoodNutritionCard
                food={food}
                grams={grams}
              />
            </ScrollView>

            <SafeAreaView
              edges={["bottom"]}
              className="bg-background border-t border-border"
            >
              <View className="px-4 py-3">
                <Pressable
                  onPress={addToMeal}
                  disabled={grams === null}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: grams === null }}
                  style={{
                    minHeight: 48,
                    borderRadius: 14,
                    backgroundColor: palette.primary,
                    opacity: grams === null ? 0.4 : 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={21}
                    color={theme === "dark" ? "#0D0D0D" : "#FFFFFF"}
                  />

                  <Text
                    style={{
                      color: theme === "dark" ? "#0D0D0D" : "#FFFFFF",
                      fontSize: 14,
                      fontWeight: "700",
                    }}
                  >
                    {t("food.addToMeal")}
                  </Text>
                </Pressable>
              </View>
            </SafeAreaView>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FoodIdentity({ food }: { food: FoodDetail }) {
  const { t, language } = useTranslation();

  const name =
    language === "en" && food.nameEn
      ? food.nameEn
      : food.name;

  return (
    <View className="flex-1 gap-1.5">
      <Text className="text-primary text-xs font-semibold uppercase">
        {t(`foods.${food.category}`)}
      </Text>

      <Text className="text-text text-2xl font-bold">
        {name}
      </Text>

      <Text className="text-textSecondary text-xs">
        {t("foods.subtitle")}
      </Text>
    </View>
  );
}
