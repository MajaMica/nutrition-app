import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Step = {
  id: string;
  order: number;
  text: string;
  textEn: string | null;
};

type Props = {
  steps: Step[];
};

export default function RecipeInstructions({ steps }: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];

  if (!steps.length) return null;

  const orderedSteps = [...steps].sort(
    (a, b) => a.order - b.order
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: palette.text }]}>
        {t("recipe.instructions")}
      </Text>

      {orderedSteps.map((step, index) => (
        <View key={step.id} style={styles.row}>
          <View style={styles.timeline}>
            <View
              style={[
                styles.number,
                {
                  backgroundColor: `${palette.primary}10`,
                  borderColor: `${palette.primary}30`,
                },
              ]}
            >
              <Text
                style={[
                  styles.numberText,
                  { color: palette.primary },
                ]}
              >
                {String(index + 1).padStart(2, "0")}
              </Text>
            </View>

            {index < orderedSteps.length - 1 && (
              <View
                style={[
                  styles.line,
                  { backgroundColor: palette.border },
                ]}
              />
            )}
          </View>

          <Text
            style={[
              styles.instruction,
              { color: palette.text },
            ]}
          >
            {language === "en" && step.textEn
              ? step.textEn
              : step.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    gap: 14,
  },
  timeline: {
    width: 32,
    alignItems: "center",
  },
  number: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: {
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  line: {
    width: 1,
    flex: 1,
    marginVertical: 5,
  },
  instruction: {
    flex: 1,
    fontSize: 14,
    lineHeight: 23,
    paddingTop: 4,
    paddingBottom: 24,
  },
});
