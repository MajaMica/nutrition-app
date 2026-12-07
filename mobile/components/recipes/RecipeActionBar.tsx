import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  addedMessage: string | null;
  onAdd: () => void;
};

export default function RecipeActionBar({
  addedMessage,
  onAdd,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const foreground = addedMessage
    ? palette.primary
    : palette.background;

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{
        backgroundColor: palette.background,
        borderTopWidth: 1,
        borderTopColor: palette.border,
      }}
    >
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <Pressable
          accessibilityRole="button"
          onPress={onAdd}
          style={({ pressed }) => ({
            minHeight: 48,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: palette.primary,
            backgroundColor: addedMessage
              ? palette.surface
              : palette.primary,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingHorizontal: 16,
            paddingVertical: 12,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Ionicons
            name={
              addedMessage
                ? "checkmark-circle-outline"
                : "calendar-outline"
            }
            size={20}
            color={foreground}
          />

          <Text
            style={{
              color: foreground,
              fontSize: 14,
              fontWeight: "700",
              flexShrink: 1,
              textAlign: "center",
            }}
          >
            {addedMessage || t("recipe.addToPlan")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
