import { ScrollView, Pressable, Text } from "react-native";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import {
  recipeCategories,
  type RecipeCategory,
} from "../../constants/recipeCategories";

type Props = {
  selected: RecipeCategory;
  onChange: (category: RecipeCategory) => void;
};

export default function MealCategoryFilter({
  selected,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 8,
      }}
    >
      {recipeCategories.map((category) => {
        const active = selected === category.id;

        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(category.id)}
            style={{
              backgroundColor: active
                ? palette.primary
                : palette.surface,
              borderColor: active
                ? palette.primary
                : palette.border,
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 10,
              minHeight: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: active
                  ? theme === "dark" ? "#0D0D0D" : "#FFFFFF"
                  : palette.textSecondary,
                fontSize: 13,
                lineHeight: 18,
                fontWeight: "600",
              }}
            >
              {t(category.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
