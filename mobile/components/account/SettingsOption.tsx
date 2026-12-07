import type { ReactNode } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  leading: ReactNode;
  preview?: ReactNode;
};

export default function SettingsOption({
  label,
  description,
  selected,
  onPress,
  leading,
  preview,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      className="rounded-3xl border p-4 gap-4"
      style={{
        borderColor: selected ? palette.primary : palette.border,
        backgroundColor: selected
          ? `${palette.primary}08`
          : palette.surface,
      }}
    >
      {preview}

      <View className="flex-row items-center gap-3">
        <View
          className="w-11 h-11 rounded-xl items-center justify-center"
          style={{ backgroundColor: `${palette.primary}12` }}
        >
          {leading}
        </View>

        <View className="flex-1 gap-1">
          <Text className="text-text text-base font-semibold">
            {label}
          </Text>

          {description && (
            <Text className="text-textSecondary text-xs">
              {description}
            </Text>
          )}
        </View>

        <Ionicons
          name={selected ? "checkmark-circle" : "ellipse-outline"}
          size={23}
          color={selected ? palette.primary : palette.textSecondary}
        />
      </View>
    </Pressable>
  );
}
