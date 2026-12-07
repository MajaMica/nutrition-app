import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <AccountHeader title={t("account.notificationsTitle")} />

      <View className="flex-1 items-center justify-center px-6">
        <View
          className="w-28 h-28 rounded-full items-center justify-center mb-6 border"
          style={{
            backgroundColor: `${palette.primary}08`,
            borderColor: `${palette.primary}20`,
          }}
        >
          <View
            className="w-20 h-20 rounded-full items-center justify-center"
            style={{
              backgroundColor: `${palette.primary}12`,
            }}
          >
            <Ionicons
              name="notifications-outline"
              size={38}
              color={palette.primary}
            />
          </View>
        </View>

        <Text className="text-text text-xl font-bold text-center mb-3">
          {t("placeholder.comingSoon")}
        </Text>

        <Text className="text-textSecondary text-sm leading-6 text-center max-w-xs">
          {t("placeholder.notificationsDesc")}
        </Text>
      </View>
    </SafeAreaView>
  );
}
