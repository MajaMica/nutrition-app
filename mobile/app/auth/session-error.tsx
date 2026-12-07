import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "../../contexts/LanguageContext";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function SessionErrorScreen() {
  const { language } = useLanguage();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-8 gap-4">
        <Ionicons
          name="shield-outline"
          size={48}
          color={palette.primary}
        />
        <Text className="text-text text-xl font-bold text-center">
          {language === "sr"
            ? "Sesija nije dostupna"
            : "Session unavailable"}
        </Text>
        <Text className="text-textSecondary text-base text-center">
          {language === "sr"
            ? "Proveri internet vezu i ponovo pokreni aplikaciju."
            : "Check your internet connection and restart the app."}
        </Text>
      </View>
    </SafeAreaView>
  );
}
