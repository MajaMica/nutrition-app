import type { ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export type ProfileMenuItemData = {
  id: string;
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  value?: string;
  onPress: () => void;
};

export default function ProfileMenuItem({
  item,
}: {
  item: ProfileMenuItemData;
}) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <Pressable
      onPress={item.onPress}
      accessibilityRole="button"
      accessibilityLabel={
        item.value
          ? `${item.label}, ${item.value}`
          : item.label
      }
      className="flex-row items-center gap-3 px-3 py-3"
    >
      <View
        className="w-9 h-9 rounded-xl items-center justify-center"
        style={{ backgroundColor: `${palette.primary}10` }}
      >
        <Ionicons
          name={item.icon}
          size={19}
          color={palette.primary}
        />
      </View>

      <Text className="flex-1 text-text text-sm font-medium">
        {item.label}
      </Text>

      {item.value ? (
        <Text className="text-textSecondary text-xs">
          {item.value}
        </Text>
      ) : null}

      <Ionicons
        name="chevron-forward-outline"
        size={16}
        color={palette.textSecondary}
      />
    </Pressable>
  );
}
