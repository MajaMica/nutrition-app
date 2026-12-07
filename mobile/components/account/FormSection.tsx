import type { ReactNode, ComponentProps } from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  title: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  children: ReactNode;
  contained?: boolean;
};

export default function FormSection({
  title,
  icon,
  children,
  contained = true,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="gap-3 mb-6">
      <View className="flex-row items-center gap-2">
        <Ionicons name={icon} size={20} color={palette.primary} />
        <Text className="text-text text-base font-semibold">
          {title}
        </Text>
      </View>

      <View
        className={
          contained
            ? "bg-surface border border-border rounded-3xl p-4 gap-4"
            : "gap-3"
        }
      >
        {children}
      </View>
    </View>
  );
}
