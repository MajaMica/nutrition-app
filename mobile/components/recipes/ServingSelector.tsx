import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  value: number;
  onChange: (value: number) => void;
};

export default function ServingSelector({
  value,
  onChange,
}: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const palette = colors[theme];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: palette.background,
        borderColor: palette.border,
        borderWidth: 1,
        borderRadius: 12,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          language === "en" ? "Decrease servings" : "Smanji broj porcija"
        }
        accessibilityState={{ disabled: value <= 1 }}
        disabled={value <= 1}
        onPress={() => onChange(Math.max(1, value - 1))}
        style={{
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
          opacity: value <= 1 ? 0.3 : 1,
        }}
      >
        <Ionicons
          name="remove-outline"
          size={18}
          color={palette.text}
        />
      </Pressable>

      <View style={{ alignItems: "center", minWidth: 42 }}>
        <Text
          style={{
            color: palette.text,
            fontSize: 15,
            fontWeight: "700",
            fontVariant: ["tabular-nums"],
          }}
        >
          {value}
        </Text>

        <Text
          style={{
            color: palette.textSecondary,
            fontSize: 10,
          }}
        >
          {value === 1
            ? t("recipe.serving")
            : t("recipe.servings")}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          language === "en" ? "Increase servings" : "Povećaj broj porcija"
        }
        onPress={() => onChange(value + 1)}
        style={{
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons
          name="add-outline"
          size={18}
          color={palette.primary}
        />
      </Pressable>
    </View>
  );
}
