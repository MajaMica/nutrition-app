import { View, Text, ScrollView, Pressable } from "react-native";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

const categories = [
  "all",
  "dairy",
  "meat",
  "fish",
  "seafood",
  "veggies",
  "fruits",
  "grains",
  "legumes",
  "nuts",
  "oils",
  "sweets",
  "drinks",
  "traditional",
];

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function FoodCategoryFilter({ value, onChange }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="pb-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 8,
        }}
      >
        {categories.map((category) => {
          const active = value === category;

          return (
            <Pressable
              key={category}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(category)}
              style={{
                backgroundColor: active
                  ? `${palette.primary}15`
                  : palette.surface,
                borderColor: active
                  ? palette.primary
                  : palette.border,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 14,
                minHeight: 38,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: active
                    ? palette.primary
                    : palette.textSecondary,
                  fontSize: 12,
                  fontWeight: active ? "600" : "500",
                }}
              >
                {t(`foods.${category}`)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
