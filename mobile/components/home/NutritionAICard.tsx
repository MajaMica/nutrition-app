import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { aiColors } from "../../theme/ai";
import { spacing, radius } from "../../theme/tokens";
import AIPortrait from "../ai/AIPortrait";
import AIStatus from "../ai/AIStatus";
import AILightEffect from "../ai/AILightEffect";

export default function NutritionAICard() {
  const { t } = useTranslation();


  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        t("home.ai.open")
      }
      onPress={() => router.push("/chat")}
      style={({ pressed }) => [
        styles.card,
        { opacity: pressed ? 0.88 : 1 },
      ]}
    >
      <AIPortrait />
      <AILightEffect />

      <View style={styles.content}>
        <View style={styles.eyebrow}>
          <AIStatus />
          <Text style={styles.eyebrowText}>{t("home.ai.eyebrow")}</Text>
        </View>

        <View style={styles.identity}>
          <Text style={styles.title}>NEMANJA</Text>
          <Text style={styles.ai}>AI</Text>
        </View>

        <Text style={styles.description}>
          {t("home.ai.description")}
        </Text>

        <View style={styles.button}>
          <Text style={styles.buttonText}>
            {t("home.ai.action")}
          </Text>

          <Ionicons
            name="arrow-forward"
            size={16}
            color={aiColors.buttonText}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    minHeight: 210,
    backgroundColor: aiColors.background,
    borderColor: aiColors.border,
    borderWidth: 1,
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  content: {
    padding: spacing.lg,
    alignItems: "flex-start",
    gap: spacing.md,
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eyebrowText: {
    color: aiColors.primary,
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  identity: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  title: {
    color: aiColors.text,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -1,
  },
  ai: {
    color: aiColors.primary,
    fontSize: 26,
    fontWeight: "300",
  },
  description: {
    color: aiColors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    maxWidth: 155,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: aiColors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
  buttonText: {
    color: aiColors.buttonText,
    fontSize: 11,
    fontWeight: "700",
  },
});
