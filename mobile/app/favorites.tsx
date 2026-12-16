import { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { createUserStorage } from "../lib/userStorage";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "../hooks/useTranslation";
import { useTheme } from "../contexts/ThemeContext";
import { colors } from "../theme/tokens";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../lib/api";

import type { Recipe } from "../types/recipe";
import type { RecipeCategory } from "../constants/recipeCategories";
import MealCategoryFilter from "../components/recipes/MealCategoryFilter";
import RecipeCard from "../components/recipes/RecipeCard";

export default function FavoritesScreen() {
  const { user } = useAuth();
  const userStorage = createUserStorage(user?.id);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<RecipeCategory>("all");
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const { width } = useWindowDimensions();
  const cardWidth = (width - 44) / 2;
  const buttonText = theme === "dark" ? "#0D0D0D" : "#FFFFFF";

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  async function loadFavorites() {
    try {
      setLoading(true);
      const raw = await userStorage.getItem("favorite_recipes");
      const favoriteIds = raw ? (JSON.parse(raw) as string[]) : [];

      if (favoriteIds.length === 0) {
        setFavorites([]);
        setLoading(false);
        return;
      }

      const allRecipes = await apiGet<Recipe[]>("/recipes");
      const filtered = allRecipes.filter((r) => favoriteIds.includes(r.id));
      setFavorites(filtered);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const filteredFavorites = favorites.filter((recipe) => {
    if (selectedFilter === "all") return true;
    
    if (Array.isArray(recipe.mealTypes) && recipe.mealTypes.length > 0) {
      return recipe.mealTypes.some((t) => t.toLowerCase() === selectedFilter);
    }
    
    return recipe.mealType?.toLowerCase() === selectedFilter;
  });

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="px-4 pt-2 pb-3 flex-row items-center">
        <Pressable
          onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
          className="w-12 h-12 items-center justify-center -ml-3"
        >
          <Ionicons name="arrow-back-outline" size={22} color={palette.text} />
        </Pressable>
        <Text className="text-text text-lg font-bold flex-1 text-center pr-9">
          {t("home.favorites")}
        </Text>
      </View>

      {!loading && favorites.length > 0 && (
        <MealCategoryFilter
          selected={selectedFilter}
          onChange={setSelectedFilter}
        />
      )}

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={palette.primary} size="large" />
        </View>
      ) : favorites.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8 pb-12">
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: `${palette.primary}0D`,
              borderColor: `${palette.primary}25`,
              borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
            }}
          >
            <Ionicons
              name="heart-outline"
              size={38}
              color={palette.primary}
            />
          </View>

          <Text
            className="text-text text-xl font-bold text-center mb-3"
            style={{ letterSpacing: -0.5 }}
          >
            {t("favorites.empty")}
          </Text>

          <Text
            className="text-textSecondary text-sm text-center mb-8"
            style={{ lineHeight: 22, maxWidth: 280 }}
          >
            {t("favorites.emptyDesc")}
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/recipes")}
            style={{
              width: "100%",
              maxWidth: 280,
              minHeight: 50,
              borderRadius: 14,
              backgroundColor: palette.primary,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              paddingHorizontal: 16,
            }}
          >
            <Text
              style={{
                color: buttonText,
                fontSize: 14,
                fontWeight: "700",
              }}
            >
              {t("favorites.explore")}
            </Text>

            <Ionicons
              name="arrow-forward-outline"
              size={18}
              color={buttonText}
            />
          </Pressable>
        </View>
      ) : filteredFavorites.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              backgroundColor: palette.surface,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Ionicons
              name="search-outline"
              size={28}
              color={palette.textSecondary}
            />
          </View>

          <Text className="text-textSecondary text-sm text-center">
            {t("favorites.emptyCategory")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredFavorites}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 24,
          }}
          columnWrapperStyle={{
            gap: 12,
            marginBottom: 12,
          }}
          renderItem={({ item }) => (
            <View style={{ width: cardWidth }}>
              <RecipeCard recipe={item} variant="grid" />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}