import { View, Text, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useTranslation } from "../hooks/useTranslation";
import { colors } from "../theme/tokens";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  icon: keyof typeof Ionicons.glyphMap;
};

export function OnboardingNumberInput({
  value,
  onChange,
  placeholder,
  label,
  unit,
  min,
  max,
  icon,
}: Props) {
  const { theme } = useTheme();
  const { language } = useTranslation();
  const palette = colors[theme];

  const adjust = (direction: number) => {
    const current = value === "" ? Number(placeholder) : Number(value);
    const next = Math.min(max, Math.max(min, current + direction));
    onChange(String(next));
  };

  return (
    <View className="bg-surface border border-border rounded-3xl p-5">
      <View className="items-center mb-6">
        <View
          className="w-16 h-16 rounded-3xl items-center justify-center"
          style={{ backgroundColor: `${palette.primary}12` }}
        >
          <Ionicons name={icon} size={30} color={palette.primary} />
        </View>
      </View>

      <View className="flex-row items-center justify-between gap-3">
        <Pressable
          onPress={() => adjust(-1)}
          accessibilityRole="button"
          accessibilityLabel={language === "sr" ? "Smanji" : "Decrease"}
          className="w-12 h-12 rounded-2xl border border-border items-center justify-center"
        >
          <Ionicons
            name="remove-outline"
            size={25}
            color={palette.primary}
          />
        </Pressable>

        <View className="flex-1 items-center">
          <TextInput
            value={value}
            onChangeText={(text) => {
              if (/^\d*$/.test(text)) onChange(text);
            }}
            placeholder={placeholder}
            placeholderTextColor={palette.textSecondary}
            accessibilityLabel={label}
            keyboardType="number-pad"
            maxLength={String(max).length}
            selectTextOnFocus
            className="w-full text-text font-bold text-center"
            style={{
              fontSize: 46,
              fontVariant: ["tabular-nums"],
              padding: 0,
            }}
          />

          {unit && (
            <Text
              className="text-base font-medium mt-1"
              style={{ color: palette.primary }}
            >
              {unit}
            </Text>
          )}
        </View>

        <Pressable
          onPress={() => adjust(1)}
          accessibilityRole="button"
          accessibilityLabel={language === "sr" ? "Povećaj" : "Increase"}
          className="w-12 h-12 rounded-2xl border border-border items-center justify-center"
        >
          <Ionicons
            name="add-outline"
            size={25}
            color={palette.primary}
          />
        </Pressable>
      </View>

      <View
        className="flex-row items-end justify-between mt-8"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: 25 }, (_, index) => (
          <View
            key={index}
            style={{
              width: index === 12 ? 3 : 1.5,
              height: index % 4 === 0 ? 24 : 12,
              borderRadius: 2,
              backgroundColor:
                index === 12 ? palette.primary : palette.border,
            }}
          />
        ))}
      </View>
    </View>
  );
}
