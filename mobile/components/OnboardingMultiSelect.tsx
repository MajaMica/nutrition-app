import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { colors } from "../theme/tokens";

type Option = {
  id: string;
  label: string;
};

type Props = {
  options: Option[];
  selected: string[];
  onToggle: (id: string) => void;
};

export function OnboardingMultiSelect({
  options,
  selected,
  onToggle,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="flex-row flex-wrap justify-between gap-y-3">
      {options.map((option) => {
        const active = selected.includes(option.id);

        return (
          <Pressable
            key={option.id}
            onPress={() => onToggle(option.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            className="flex-row items-center gap-2 rounded-2xl border px-3 py-4"
            style={{
              width: "48.5%",
              minHeight: 64,
              backgroundColor: active
                ? `${palette.primary}0C`
                : palette.surface,
              borderColor: active
                ? palette.primary
                : palette.border,
            }}
          >
            <Text className="flex-1 text-text text-sm font-medium">
              {option.label}
            </Text>

            <Ionicons
              name={
                active
                  ? "checkmark-circle"
                  : "ellipse-outline"
              }
              size={21}
              color={
                active
                  ? palette.primary
                  : palette.textSecondary
              }
            />
          </Pressable>
        );
      })}
    </View>
  );
}
