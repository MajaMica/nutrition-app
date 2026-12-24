import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { apiGetAuth } from "../../lib/api";
import {
  formatConsultationMoney,
  type ConsultationConfig,
} from "../../lib/consultations";
import { colors, spacing, radius } from "../../theme/tokens";

export default function ConsultationCard() {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];
  const locale = language === "en" ? "en-US" : "sr-RS";
  const [config, setConfig] = useState<ConsultationConfig | null>(null);

  useEffect(() => {
    let active = true;

    apiGetAuth<ConsultationConfig>("/consultations/config")
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("home.consultations.action")}
      onPress={() => router.push("/account/consultations")}
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.icon,
            { backgroundColor: `${palette.primary}18` },
          ]}
        >
          <Ionicons
            name="headset-outline"
            size={26}
            color={palette.primary}
          />
        </View>

        <View style={styles.content}>
          <Text style={[styles.eyebrow, { color: palette.primary }]}>
            {t("home.consultations.eyebrow")}
          </Text>

          <Text style={[styles.title, { color: palette.text }]}>
            {t("home.consultations.title")}
          </Text>

          <Text style={[styles.description, { color: palette.textSecondary }]}>
            {t("home.consultations.description")}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Text style={[styles.action, { color: palette.primary }]}>
          {t("home.consultations.action")}
        </Text>

        <View style={styles.footerRight}>
          {config && (
            <Text style={[styles.price, { color: palette.textSecondary }]}>
              {formatConsultationMoney(
                config.amountCents,
                config.currency,
                locale
              )}
            </Text>
          )}

          <Ionicons
            name="arrow-up-outline"
            size={20}
            color={palette.primary}
            style={styles.arrow}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    gap: spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  action: {
    fontSize: 13,
    fontWeight: "600",
  },
  footerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  price: {
    fontSize: 12,
    fontWeight: "600",
  },
  arrow: {
    transform: [{ rotate: "45deg" }],
  },
});
