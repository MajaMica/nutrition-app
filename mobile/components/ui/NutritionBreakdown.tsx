import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

export type NutritionValues = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  salt?: number | null;
  saturatedFat?: number | null;
};

type Props = {
  values: NutritionValues;
  precision?: number;
};

export default function NutritionBreakdown({
  values,
  precision = 1,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const format = (value: number, digits = precision) => {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
  };

  const macros = [
    {
      key: "protein",
      value: values.protein,
      energy: Math.max(0, values.protein * 4),
      color: palette.primary,
    },
    {
      key: "carbs",
      value: values.carbs,
      energy: Math.max(0, values.carbs * 4),
      color: "#819D59",
    },
    {
      key: "fat",
      value: values.fat,
      energy: Math.max(0, values.fat * 9),
      color: "#52643B",
    },
  ];

  const totalEnergy = macros.reduce(
    (sum, macro) => sum + macro.energy,
    0
  );

  const secondary = [
    {
      key: "recipe.fiber",
      value: values.fiber,
      digits: precision,
    },
    {
      key: "recipe.sugar",
      value: values.sugar,
      digits: precision,
    },
    {
      key: "recipe.salt",
      value: values.salt,
      digits: 2,
    },
    {
      key: "recipe.saturatedFat",
      value: values.saturatedFat,
      digits: precision,
    },
  ].filter((item) => item.value !== undefined);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.track,
          { backgroundColor: palette.border },
        ]}
      >
        {totalEnergy > 0 &&
          macros
            .filter((macro) => macro.energy > 0)
            .map((macro) => (
              <View
                key={macro.key}
                style={{
                  flex: macro.energy,
                  backgroundColor: macro.color,
                  borderRadius: 4,
                }}
              />
            ))}
      </View>

      <View style={styles.macros}>
        {macros.map((macro) => (
          <View key={macro.key} style={styles.macro}>
            <View style={styles.macroLabel}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: macro.color },
                ]}
              />

              <Text
                style={[
                  styles.label,
                  { color: palette.textSecondary },
                ]}
              >
                {t(`customRecipe.${macro.key}`)}
              </Text>
            </View>

            <Text
              style={[
                styles.macroValue,
                { color: palette.text },
              ]}
            >
              {format(macro.value)} g
            </Text>
          </View>
        ))}
      </View>

      <View
        style={[
          styles.secondary,
          { borderTopColor: palette.border },
        ]}
      >
        {secondary.map((item) => (
          <View key={item.key} style={styles.secondaryItem}>
            <Text
              style={[
                styles.label,
                { color: palette.textSecondary },
              ]}
            >
              {t(item.key)}
            </Text>

            <Text
              style={[
                styles.secondaryValue,
                { color: palette.text },
              ]}
            >
              {item.value == null
                ? "—"
                : `${format(item.value, item.digits)} g`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  track: {
    height: 5,
    borderRadius: 4,
    flexDirection: "row",
    gap: 3,
    overflow: "hidden",
  },
  macros: {
    flexDirection: "row",
  },
  macro: {
    flex: 1,
    alignItems: "center",
    gap: 5,
  },
  macroLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  secondary: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderTopWidth: 1,
    paddingTop: 12,
    rowGap: 12,
  },
  secondaryItem: {
    width: "50%",
    gap: 4,
  },
  secondaryValue: {
    fontSize: 13,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});
