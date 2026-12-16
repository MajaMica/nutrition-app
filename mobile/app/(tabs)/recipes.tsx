import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRecipes } from "../../hooks/useRecipes";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import { recipeCategories } from "../../constants/recipeCategories";
import RecipesHeader from "../../components/recipes/RecipesHeader";
import RecipeSearch from "../../components/recipes/RecipeSearch";
import MealCategoryFilter from "../../components/recipes/MealCategoryFilter";
import RecipeCard from "../../components/recipes/RecipeCard";

export default function RecipesScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const { width } = useWindowDimensions();

  const {
    recipes,
    filteredRecipes,
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    retry,
  } = useRecipes();

  const cardWidth = (width - 44) / 2;

  const categoryLabel = recipeCategories.find(
    (item) => item.id === category
  )?.labelKey ?? "recipes.all";

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top"]}
    >
      <RecipesHeader />

      <RecipeSearch
        value={search}
        onChange={setSearch}
      />

      <MealCategoryFilter
        selected={category}
        onChange={setCategory}
      />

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
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8 gap-4">
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={palette.textSecondary}
          />

          <Text className="text-textSecondary text-center">
            {t("recipes.loadError")}
          </Text>

          <Pressable
            onPress={retry}
            accessibilityRole="button"
            className="bg-surface border border-border rounded-xl px-5 py-3"
          >
            <Text className="text-primary font-semibold">
              {t("recipes.retry")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredRecipes}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 24,
            flexGrow: 1,
          }}
          columnWrapperStyle={{
            gap: 12,
            marginBottom: 12,
          }}
          ListHeaderComponent={
            <View className="flex-row items-center justify-between pb-4">
              <Text className="text-text font-bold text-lg">
                {t(categoryLabel)}
              </Text>

              <Text className="text-textSecondary text-xs">
                {`${t("recipes.count")}: ${filteredRecipes.length}`}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center gap-3 py-12">
              <Ionicons
                name="restaurant-outline"
                size={38}
                color={palette.textSecondary}
              />

              <Text className="text-textSecondary text-center">
                {recipes.length === 0
                  ? t("recipes.empty")
                  : t("recipes.noResults")}
              </Text>
            </View>
          }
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
