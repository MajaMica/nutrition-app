import { useState, useEffect } from "react";
import { View, Text, TextInput, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useLanguage } from "../../contexts/LanguageContext";
import i18n from "../../locales";
import { apiGet } from "../../lib/api";

import { Ionicons } from "@expo/vector-icons";
import type { Recipe } from "../../types/recipe";
import RecipeCard from "../../components/recipes/RecipeCard";

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const { language } = useLanguage();
  const t = (key: string) => i18n.t(key);

  useEffect(() => {
    loadRecipes();
  }, []);

  async function loadRecipes() {
    try {
      setLoading(true);
      const data = await apiGet<Recipe[]>("/recipes");
      setRecipes(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = recipes.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    (r.titleEn?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="pt-2 pb-3 px-4 flex-row items-center justify-between">
        <Text className="text-text text-lg font-bold flex-1 text-center">
          {t("recipes.title")}
        </Text>
        <Pressable
          onPress={() => router.push("/favorites")}
          accessibilityRole="button"
          accessibilityLabel={language === "en" ? "Favorites" : "Omiljeni recepti"}
          className="w-12 h-12 items-center justify-center"
        >
          <Text className="text-primary">
            <Ionicons name="heart-outline" size={25} />
          </Text>
        </Pressable>
      </View>

      <View className="px-4 pb-3">
        <View className="h-12 bg-surface rounded-xl flex-row items-center px-4">
          <Text className="text-textSecondary text-lg mr-2">🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t("recipes.search")}
            placeholderTextColor="#9EADBF"
            className="flex-1 text-text text-base h-full"
          />
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {loading ? (
          <View className="items-center py-12">
            <ActivityIndicator color="#B3FF47" size="large" />
            <Text className="text-textSecondary text-sm mt-4">
              {t("common.loading")}
            </Text>
          </View>
        ) : error ? (
          <View className="items-center py-12 px-6">
            <Text className="text-4xl mb-3">⚠️</Text>
            <Text className="text-textSecondary text-base text-center">
              {error}
            </Text>
          </View>
        ) : filtered.length === 0 ? (
          <View className="items-center py-12 px-6">
            <Text className="text-4xl mb-3">🍽️</Text>
            <Text className="text-textSecondary text-base text-center">
              {recipes.length === 0
                ? t("recipes.empty")
                : t("recipes.noResults")}
            </Text>
          </View>
        ) : (
          <View className="px-4">
            {filtered.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </View>
        )}

        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}