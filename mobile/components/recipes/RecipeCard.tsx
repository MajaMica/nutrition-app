import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import type { Recipe } from "../../types/recipe";

export const COMPACT_RECIPE_WIDTH = 170;

type Props = {
  recipe: Recipe;
  variant?: "compact" | "full" | "grid";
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
  const { language, t } = useTranslation();
  const compact = variant === "compact";
  const grid = variant === "grid";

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
    ? t(mealKey)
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
          : grid
            ? "bg-surface rounded-2xl border border-border overflow-hidden"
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
          height: compact ? 213 : grid ? undefined : 192,
          aspectRatio: grid ? 4 / 5 : undefined,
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

      <View className={compact ? "gap-1" : grid ? "p-3 gap-2" : "p-4 gap-2"}>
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
          className={grid ? "text-text text-sm font-semibold" : "text-text text-base font-semibold"}
          style={grid ? { height: 40, lineHeight: 20 } : undefined}
          numberOfLines={2}
        >
          {title}
        </Text>

        {grid && (
          <View className="flex-row items-center justify-between gap-1">
            <Text className="text-textSecondary text-xs flex-1" numberOfLines={1}>
              {mealLabel}
            </Text>
            <View className="flex-row items-center gap-1">
              <Text className="text-primary">
                <Ionicons name="flame-outline" size={13} />
              </Text>
              <Text className="text-primary text-xs font-semibold">
                {Math.round(recipe.calories)} kcal
              </Text>
            </View>
          </View>
        )}

        {!compact && !grid && (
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
