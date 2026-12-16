import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Updates from "expo-updates";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, spacing, radius } from "../../theme/tokens";

export default function BetaNotice() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  if (!__DEV__ && Updates.channel !== "beta" && Updates.channel !== "preview") {
    return null;
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: `${palette.primary}30`,
        },
      ]}
    >
      <View style={styles.header}>
        <Ionicons
          name="sparkles-outline"
          size={16}
          color={palette.primary}
        />
        <Text style={[styles.eyebrow, { color: palette.primary }]}>
          {t("home.beta.eyebrow")}
        </Text>
      </View>

      <Text style={[styles.title, { color: palette.text }]}>
        {t("home.beta.title")}
      </Text>

      <Text
        style={[
          styles.description,
          { color: palette.textSecondary },
        ]}
      >
        {t("home.beta.description")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  description: {
    fontSize: 12,
    lineHeight: 19,
  },
});
