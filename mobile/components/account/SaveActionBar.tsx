import { Text, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  saving: boolean;
  disabled?: boolean;
  onSave: () => void;
};

export default function SaveActionBar({
  saving,
  disabled = false,
  onSave,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];
  const foreground = theme === "dark" ? "#0D0D0D" : "#FFFFFF";
  const inactive = saving || disabled;

  return (
    <SafeAreaView
      edges={["bottom"]}
      className="bg-background border-t border-border" style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 }}
    >
      <Pressable
        onPress={onSave}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive, busy: saving }}
        className="min-h-12 rounded-xl flex-row items-center justify-center gap-2"
        style={{
          backgroundColor: palette.primary,
          opacity: inactive ? 0.5 : 1,
        }}
      >
        {saving ? (
          <ActivityIndicator color={foreground} />
        ) : (
          <>
            <Ionicons
              name="checkmark-outline"
              size={21}
              color={foreground}
            />
            <Text style={{ color: foreground }} className="font-semibold">
              {t("account.save")}
            </Text>
          </>
        )}
      </Pressable>
    </SafeAreaView>
  );
}
