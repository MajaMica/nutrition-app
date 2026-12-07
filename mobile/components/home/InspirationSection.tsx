import { View, Text, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import type { Recipe } from "../../types/recipe";
import RecipeCard, {
  COMPACT_RECIPE_WIDTH,
} from "../recipes/RecipeCard";

type Props = {
  recipes: Recipe[];
};

export default function InspirationSection({ recipes }: Props) {
  const { t } = useTranslation();


  if (recipes.length === 0) return null;

  return (
    <View className="pt-6">
      <View className="px-4 pb-4 flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-text text-xl font-bold">
            {t("home.inspiration.title")}
          </Text>

          <Text className="text-textSecondary text-xs mt-1">
            {t("home.inspiration.description")}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push("/recipes")}
          accessibilityRole="button"
          accessibilityLabel={t("home.inspiration.all")}
          className="w-10 h-10 rounded-full bg-surface border border-border items-center justify-center"
        >
          <Text className="text-primary">
            <Ionicons name="arrow-forward" size={19} />
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={COMPACT_RECIPE_WIDTH + 12}
        decelerationRate="fast"
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 12,
        }}
      >
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            variant="compact"
          />
        ))}
      </ScrollView>
    </View>
  );
}
