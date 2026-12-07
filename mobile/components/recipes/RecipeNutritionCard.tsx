import { View, Text } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import NutritionBreakdown, {
  type NutritionValues,
} from "../ui/NutritionBreakdown";
import ServingSelector from "./ServingSelector";

type Props = {
  values: NutritionValues;
  servings: number;
  onServingsChange: (value: number) => void;
};

export default function RecipeNutritionCard({
  values,
  servings,
  onServingsChange,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 12,
        marginBottom: 12,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: palette.border,
        backgroundColor: palette.surface,
        gap: 18,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <View style={{ flex: 1, gap: 5 }}>
          <Text
            style={{
              color: palette.textSecondary,
              fontSize: 10,
              fontWeight: "600",
              letterSpacing: 0.7,
              textTransform: "uppercase",
            }}
          >
            {t("recipe.nutrition")}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              gap: 5,
            }}
          >
            <Text
              style={{
                color: palette.primary,
                fontSize: 32,
                fontWeight: "800",
                letterSpacing: -1,
                fontVariant: ["tabular-nums"],
              }}
            >
              {Math.round(values.calories)}
            </Text>

            <Text
              style={{
                color: palette.textSecondary,
                fontSize: 12,
              }}
            >
              kcal
            </Text>
          </View>
        </View>

        <ServingSelector
          value={servings}
          onChange={onServingsChange}
        />
      </View>

      <NutritionBreakdown values={values} />
    </View>
  );
}
