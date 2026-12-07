import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function RecipeDetailHeader({
  isFavorite,
  onToggleFavorite,
}: Props) {
  const { theme } = useTheme();
  const { language } = useTranslation();
  const palette = colors[theme];

  const buttonStyle = {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };

  return (
    <View className="flex-row items-center justify-between px-4 pt-2 pb-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={language === "en" ? "Go back" : "Nazad"}
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/recipes");
          }
        }}
        style={buttonStyle}
      >
        <Ionicons
          name="arrow-back-outline"
          size={22}
          color={palette.text}
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          language === "en"
            ? "Favorite recipe"
            : "Omiljeni recept"
        }
        accessibilityState={{ selected: isFavorite }}
        onPress={onToggleFavorite}
        style={{
          ...buttonStyle,
          backgroundColor: isFavorite
            ? `${palette.primary}12`
            : palette.surface,
          borderColor: isFavorite
            ? `${palette.primary}40`
            : palette.border,
        }}
      >
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          size={23}
          color={isFavorite ? palette.primary : palette.text}
        />
      </Pressable>
    </View>
  );
}
