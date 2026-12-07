import { View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  };
  disabled: boolean;
  onSave: () => void;
};

export default function NutritionSummary({
  totals,
  disabled,
  onSave,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const macros = [
    {
      key: "protein",
      value: totals.protein,
      energy: Math.max(0, totals.protein * 4),
      color: palette.primary,
    },
    {
      key: "carbs",
      value: totals.carbs,
      energy: Math.max(0, totals.carbs * 4),
      color: "#819D59",
    },
    {
      key: "fat",
      value: totals.fat,
      energy: Math.max(0, totals.fat * 9),
      color: "#52643B",
    },
  ];

  const totalEnergy = macros.reduce(
    (sum, macro) => sum + macro.energy,
    0
  );

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={[
        styles.container,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.energyRow}>
        <View style={styles.energyContent}>
          <Text
            style={[
              styles.eyebrow,
              { color: palette.textSecondary },
            ]}
          >
            {t("customRecipe.totalEnergy")}
          </Text>

          <View style={styles.energyValue}>
            <Text
              style={[
                styles.calories,
                { color: palette.primary },
              ]}
            >
              {Math.round(totals.calories)}
            </Text>
            <Text style={{ color: palette.textSecondary }}>
              kcal
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.energyIcon,
            { backgroundColor: `${palette.primary}15` },
          ]}
        >
          <Ionicons
            name="flame-outline"
            size={24}
            color={palette.primary}
          />
        </View>
      </View>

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
              {Math.round(macro.value)} g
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
        {[
          { key: "fiber", value: totals.fiber },
          { key: "sugar", value: totals.sugar },
        ].map((item) => (
          <Text
            key={item.key}
            style={[
              styles.label,
              { color: palette.textSecondary },
            ]}
          >
            {t(`customRecipe.${item.key}`)}
            {" · "}
            {Math.round(item.value)} g
          </Text>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onSave}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: disabled
              ? palette.border
              : palette.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons
          name="add-outline"
          size={21}
          color={
            disabled ? palette.textSecondary : palette.background
          }
        />
        <Text
          style={[
            styles.buttonText,
            {
              color: disabled
                ? palette.textSecondary
                : palette.background,
            },
          ]}
        >
          {t("recipe.addToPlan")}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 12,
  },
  energyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  energyContent: {
    gap: 3,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  energyValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
  },
  calories: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
    fontVariant: ["tabular-nums"],
  },
  energyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 17,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  secondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  button: {
    minHeight: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
