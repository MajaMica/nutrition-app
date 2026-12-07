import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, spacing, radius } from "../../theme/tokens";

const previewPrice = 19.99;

export default function NutritionLibraryCard() {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];
  const english = language === "en";

  const price = new Intl.NumberFormat(
    english ? "en-IE" : "sr-Latn-RS",
    {
      style: "currency",
      currency: "EUR",
    }
  ).format(previewPrice);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>{t("home.library.title")}</Text>

        <Ionicons
          name="book-outline"
          size={21}
          color={palette.primary}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          t("home.library.action")
        }
        onPress={() => router.push("/ebooks")}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View style={styles.product}>
          <View style={styles.coverContainer}>
            <Image
              source={require("../../assets/images/ebooks/forbook.webp")}
              style={styles.cover}
              resizeMode="contain"
              accessible={false}
            />
          </View>

          <View style={styles.content}>
            <Text
              style={[styles.eyebrow, { color: palette.primary }]}
            >{t("home.library.eyebrow")}</Text>

            <Text style={[styles.title, { color: palette.text }]}>
              {t("home.library.headline")}
            </Text>

            <Text
              style={[
                styles.description,
                { color: palette.textSecondary },
              ]}
            >
              {t("home.library.description")}
            </Text>

            <Text style={[styles.price, { color: palette.primary }]}>
              {price}
            </Text>

            <Text
              style={[
                styles.format,
                { color: palette.textSecondary },
              ]}
            >
              {t("home.library.format")} · PDF
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.footer,
            { borderTopColor: palette.border },
          ]}
        >
          <Text style={[styles.action, { color: palette.primary }]}>
            {t("home.library.action")}
          </Text>

          <Ionicons
            name="arrow-up-outline"
            size={20}
            color={palette.primary}
            style={styles.arrow}
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  card: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  product: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  coverContainer: {
    width: 110,
    height: 170,
    justifyContent: "center",
  },
  cover: {
    width: "100%",
    height: "100%",
    borderRadius: radius.sm,
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    lineHeight: 25,
    letterSpacing: -0.6,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
  },
  price: {
    fontSize: 23,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  format: {
    fontSize: 10,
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
  arrow: {
    transform: [{ rotate: "45deg" }],
  },
});
