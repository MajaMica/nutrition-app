import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";
import SettingsOption from "../../components/account/SettingsOption";
import ThemePreview from "../../components/account/ThemePreview";

const OPTIONS = [
  {
    value: "dark",
    labelKey: "theme.dark",
    descriptionKey: "theme.darkDescription",
    icon: "moon-outline",
  },
  {
    value: "light",
    labelKey: "theme.light",
    descriptionKey: "theme.lightDescription",
    icon: "sunny-outline",
  },
] as const;

export default function ThemeScreen() {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <AccountHeader title={t("theme.title")} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <Text className="text-textSecondary text-sm leading-6 mb-5">
          {t("theme.description")}
        </Text>

        <View className="gap-4">
          {OPTIONS.map((option) => (
            <SettingsOption
              key={option.value}
              label={t(option.labelKey)}
              description={t(option.descriptionKey)}
              selected={theme === option.value}
              onPress={() => setTheme(option.value)}
              leading={
                <Ionicons
                  name={option.icon}
                  size={23}
                  color={palette.primary}
                />
              }
              preview={<ThemePreview mode={option.value} />}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
