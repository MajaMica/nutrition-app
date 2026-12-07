import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "../../contexts/LanguageContext";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";
import SettingsOption from "../../components/account/SettingsOption";

const LANGUAGES = [
  {
    id: "sr",
    code: "SR",
    label: "Srpski",
    description: "Serbian",
  },
  {
    id: "en",
    code: "EN",
    label: "English",
    description: "Engleski",
  },
] as const;

export default function LanguageScreen() {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <AccountHeader title={t("profile.language")} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <Text className="text-textSecondary text-sm leading-6 mb-5">
          {t("profile.languageDescription")}
        </Text>

        <View className="gap-3">
          {LANGUAGES.map((option) => (
            <SettingsOption
              key={option.id}
              label={option.label}
              description={option.description}
              selected={language === option.id}
              onPress={() => setLanguage(option.id)}
              leading={
                <Text className="text-primary text-base font-bold">
                  {option.code}
                </Text>
              }
            />
          ))}
        </View>

        <View className="flex-row items-start gap-2 mt-5 px-1">
          <Ionicons
            name="information-circle-outline"
            size={19}
            color={palette.primary}
          />

          <Text className="flex-1 text-textSecondary text-xs leading-5">
            {t("profile.languageHint")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
