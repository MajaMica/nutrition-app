import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { colors } from "../theme/tokens";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
};

export function OptionButton({
  icon,
  label,
  description,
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
      className="flex-row items-center gap-3 p-3.5 rounded-3xl border"
      style={{
        backgroundColor: selected
          ? `${palette.primary}0C`
          : palette.surface,
        borderColor: selected
          ? palette.primary
          : palette.border,
      }}
    >
      <View
        className="w-11 h-11 rounded-2xl items-center justify-center"
        style={{
          backgroundColor: selected
            ? `${palette.primary}20`
            : `${palette.primary}08`,
        }}
      >
        <Ionicons
          name={icon}
          size={23}
          color={palette.primary}
        />
      </View>

      <View className="flex-1">
        <Text className="text-text text-base font-semibold">
          {label}
        </Text>

        {description && (
          <Text className="text-textSecondary text-xs leading-5 mt-1">
            {description}
          </Text>
        )}
      </View>

      <Ionicons
        name={selected ? "checkmark-circle" : "ellipse-outline"}
        size={24}
        color={selected ? palette.primary : palette.textSecondary}
      />
    </Pressable>
  );
}
