import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Ingredient = {
  id: string;
  amount: number;
  unit: string;
  food: {
    name: string;
    nameEn: string | null;
  };
};

type Props = {
  ingredients: Ingredient[];
  servingsRatio: number;
};

export default function RecipeIngredients({
  ingredients,
  servingsRatio,
}: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>
          {t("recipe.ingredients")}
        </Text>

        <Text style={[styles.count, { color: palette.textSecondary }]}>
          {ingredients.length} {t("recipe.ingredientCount")}
        </Text>
      </View>

      {ingredients.map((ingredient, index) => (
        <View
          key={ingredient.id}
          style={[
            styles.row,
            {
              borderBottomColor: palette.border,
              borderBottomWidth:
                index < ingredients.length - 1 ? 1 : 0,
            },
          ]}
        >
          <View
            style={[
              styles.dot,
              { backgroundColor: palette.primary },
            ]}
          />

          <Text style={[styles.name, { color: palette.text }]}>
            {language === "en" && ingredient.food.nameEn
              ? ingredient.food.nameEn
              : ingredient.food.name}
          </Text>

          <Text style={[styles.amount, { color: palette.text }]}>
            {Math.round(ingredient.amount * servingsRatio * 10) / 10}
            {" "}
            <Text
              style={[
                styles.unit,
                { color: palette.textSecondary },
              ]}
            >
              {ingredient.unit}
            </Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  count: {
    fontSize: 11,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 46,
    paddingVertical: 12,
    gap: 12,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  name: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  amount: {
    fontSize: 14,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontSize: 12,
    fontWeight: "400",
  },
});
