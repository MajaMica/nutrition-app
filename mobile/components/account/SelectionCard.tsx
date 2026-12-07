import type { ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  selected: boolean;
  onPress: () => void;
};

export default function SelectionCard({
  label,
  icon,
  selected,
  onPress,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      className="flex-1 rounded-2xl border p-3 gap-3"
      style={{
        minHeight: 90,
        borderColor: selected ? palette.primary : palette.border,
        backgroundColor: selected
          ? `${palette.primary}12`
          : palette.surface,
      }}
    >
      <View className="flex-row items-center justify-between">
        <Ionicons name={icon} size={24} color={palette.primary} />

        <Ionicons
          name={selected ? "checkmark-circle" : "ellipse-outline"}
          size={19}
          color={selected ? palette.primary : palette.textSecondary}
        />
      </View>

      <Text className="text-text text-sm font-medium">
        {label}
      </Text>
    </Pressable>
  );
}
