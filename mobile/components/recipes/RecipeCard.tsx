import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useLanguage } from "../../contexts/LanguageContext";
import i18n from "../../locales";
import type { Recipe } from "../../types/recipe";

export const COMPACT_RECIPE_WIDTH = 170;

type Props = {
  recipe: Recipe;
  variant?: "compact" | "full";
};

const mealTypeKeys: Record<string, string> = {
  dorucak: "plan.breakfast",
  rucak: "plan.lunch",
  vecera: "plan.dinner",
  uzina: "plan.snack",
  breakfast: "plan.breakfast",
  lunch: "plan.lunch",
  dinner: "plan.dinner",
  snack: "plan.snack",
};

export default function RecipeCard({
  recipe,
  variant = "full",
}: Props) {
  const { language } = useLanguage();
  const compact = variant === "compact";

  const title =
    language === "en" && recipe.titleEn
      ? recipe.titleEn
      : recipe.title;

  const description =
    language === "en" && recipe.descriptionEn
      ? recipe.descriptionEn
      : recipe.description;

  const mealKey = mealTypeKeys[recipe.mealType?.toLowerCase()];
  const mealLabel = mealKey
    ? i18n.t(mealKey)
    : recipe.mealType;

  return (
    <Pressable
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={compact ? { width: COMPACT_RECIPE_WIDTH } : undefined}
      className={
        compact
          ? "gap-2"
          : "bg-surface rounded-2xl mb-4 border border-border overflow-hidden"
      }
    >
      <View
        className={
          compact
            ? "rounded-2xl overflow-hidden bg-surface"
            : "overflow-hidden bg-background"
        }
        style={{
          width: "100%",
          height: compact ? 213 : 192,
        }}
      >
        {recipe.image ? (
          <Image
            source={{ uri: recipe.image }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-textSecondary">
              <Ionicons name="restaurant-outline" size={32} />
            </Text>
          </View>
        )}

        {recipe.isPremium && (
          <View className="absolute top-3 right-3 bg-black/70 rounded-full p-2">
            <Ionicons name="star" size={13} color="#B3FF47" />
          </View>
        )}
      </View>

      <View className={compact ? "gap-1" : "p-4 gap-2"}>
        {compact && (
          <View className="flex-row items-center gap-1">
            <Text className="text-primary">
              <Ionicons name="flame-outline" size={14} />
            </Text>
            <Text className="text-primary text-xs font-semibold">
              {Math.round(recipe.calories)} kcal
            </Text>
          </View>
        )}

        <Text
          className="text-text text-base font-semibold"
          numberOfLines={2}
        >
          {title}
        </Text>

        {!compact && (
          <>
            {description && (
              <Text
                className="text-textSecondary text-sm"
                numberOfLines={2}
              >
                {description}
              </Text>
            )}

            <Text className="text-textSecondary text-xs">
              {mealLabel} · {Math.round(recipe.calories)} kcal
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}
