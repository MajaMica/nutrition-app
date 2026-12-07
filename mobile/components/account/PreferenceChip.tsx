import { Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  variant?: "default" | "warning";
  disabled?: boolean;
};

export default function PreferenceChip({
  label,
  selected,
  onPress,
  variant = "default",
  disabled = false,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  const accent =
    variant === "warning"
      ? theme === "dark"
        ? "#FBBF24"
        : "#946200"
      : palette.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={label}
      className="flex-row items-center gap-2 px-3 py-2.5 rounded-xl border"
      style={{
        minHeight: 40,
        borderColor: selected ? accent : palette.border,
        backgroundColor: selected
          ? `${accent}14`
          : palette.background,
      }}
    >
      <Ionicons
        name={selected ? "checkmark-circle" : "add-circle-outline"}
        size={17}
        color={selected ? accent : palette.textSecondary}
      />

      <Text
        className="text-xs font-medium"
        style={{ color: selected ? accent : palette.text }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
