import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";

const WEBSITE = "https://nemanjachef.com/";
const DEVELOPER_WEBSITE = "https://zencodelab.dev/";
const APP_VERSION = Constants.expoConfig?.version;

const PRINCIPLES = [
  {
    icon: "restaurant-outline",
    labelKey: "about.culinaryKnowledge",
  },
  {
    icon: "pulse-outline",
    labelKey: "about.performance",
  },
  {
    icon: "leaf-outline",
    labelKey: "about.habits",
  },
] as const;

export default function AboutScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const [linkError, setLinkError] = useState(false);

  async function openWebsite(url: string) {
    setLinkError(false);

    try {
      await Linking.openURL(url);
    } catch {
      setLinkError(true);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <AccountHeader title={t("about.title")} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 32,
        }}
      >
        <View className="bg-surface border border-border rounded-3xl overflow-hidden mb-7">
          <Image
            source={require("../../assets/images/branding/instructor-01.webp")}
            resizeMode="contain"
            accessibilityLabel="Nemanja Ljubišavljević"
            style={{
              width: "100%",
              height: 250,
              backgroundColor: palette.surface,
            }}
          />

          <View className="p-5 gap-2">
            <Text className="text-primary text-xs font-semibold tracking-widest uppercase">
              {t("about.eyebrow")}
            </Text>

            <Text className="text-text text-2xl font-bold">
              Nemanja Ljubišavljević
            </Text>

            <Text className="text-textSecondary text-sm">
              {t("about.subtitle")}
            </Text>

            <View className="flex-row items-center gap-1 mt-1">
              <Ionicons
                name="location-outline"
                size={15}
                color={palette.primary}
              />

              <Text className="text-textSecondary text-xs">
                Abu Dhabi, UAE
              </Text>
            </View>
          </View>
        </View>

        <View className="gap-4 mb-7">
          <View
            className="rounded-full"
            style={{
              width: 32,
              height: 3,
              backgroundColor: palette.primary,
            }}
          />

          <Text className="text-text text-xl font-bold">
            {t("about.philosophy")}
          </Text>

          <Text className="text-textSecondary text-sm leading-6">
            {t("about.bio1")}
          </Text>

          <Text className="text-textSecondary text-sm leading-6">
            {t("about.bio2")}
          </Text>
        </View>

        <View className="bg-surface border border-border rounded-3xl px-4 mb-6">
          {PRINCIPLES.map((principle, index) => (
            <View key={principle.labelKey}>
              {index > 0 && (
                <View className="h-px bg-border ml-12" />
              )}

              <View className="flex-row items-center gap-3 py-3">
                <View
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{
                    backgroundColor: `${palette.primary}12`,
                  }}
                >
                  <Ionicons
                    name={principle.icon}
                    size={21}
                    color={palette.primary}
                  />
                </View>

                <Text className="flex-1 text-text text-sm font-medium">
                  {t(principle.labelKey)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => openWebsite(WEBSITE)}
          accessibilityRole="link"
          className="rounded-2xl p-4 flex-row items-center gap-3"
          style={{ backgroundColor: palette.primary }}
        >
          <Ionicons
            name="globe-outline"
            size={26}
            color={theme === "dark" ? "#0D0D0D" : "#FFFFFF"}
          />

          <View className="flex-1 gap-1">
            <Text
              className="text-base font-semibold"
              style={{
                color: theme === "dark" ? "#0D0D0D" : "#FFFFFF",
              }}
            >
              {t("about.website")}
            </Text>

            <Text
              className="text-xs"
              style={{
                color: theme === "dark" ? "#34451D" : "#FFFFFF",
              }}
            >
              nemanjachef.com
            </Text>
          </View>

          <Ionicons
            name="arrow-up-outline"
            size={22}
            color={theme === "dark" ? "#0D0D0D" : "#FFFFFF"}
            style={{ transform: [{ rotate: "45deg" }] }}
          />
        </Pressable>

        {linkError && (
          <Text
            accessibilityRole="alert"
            className="text-red-500 text-xs mt-3"
          >
            {t("about.linkError")}
          </Text>
        )}

        <View className="items-center mt-8 pt-6 border-t border-border gap-2">
          <Text className="text-text text-sm font-semibold">
            Chef Nemanja
          </Text>

          {APP_VERSION && (
            <Text className="text-textSecondary text-xs">
              {t("about.version")} {APP_VERSION}
            </Text>
          )}

          <Text className="text-textSecondary text-xs">
            © 2026 Chef Nemanja
          </Text>

          <View className="items-center mt-4 gap-1">
            <Text className="text-textSecondary text-xs">
              Engineered by
            </Text>

            <Pressable
              onPress={() => openWebsite(DEVELOPER_WEBSITE)}
              accessibilityRole="link"
              accessibilityLabel="ZenCode — zencodelab.dev"
              className="items-center gap-2 px-4 py-3"
            >
              <View className="flex-row items-center gap-2">
                <Text
                  className="text-text text-base font-bold"
                  style={{ letterSpacing: 4 }}
                >
                  ZENCODE
                </Text>

                <Ionicons
                  name="open-outline"
                  size={14}
                  color={palette.primary}
                />
              </View>

              <Text className="text-textSecondary text-xs">
                zencodelab.dev
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
