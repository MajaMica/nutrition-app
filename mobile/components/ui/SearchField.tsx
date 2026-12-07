import { View, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  placeholderKey: string;
  value: string;
  onChange: (value: string) => void;
};

export default function SearchField({ value, onChange, placeholderKey }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="px-4 pb-4">
      <View className="h-12 bg-surface border border-border rounded-2xl flex-row items-center px-4 gap-3">
        <Ionicons
          name="search-outline"
          size={21}
          color={palette.textSecondary}
        />

        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={t(placeholderKey)}
          accessibilityLabel={t(placeholderKey)}
          placeholderTextColor={palette.textSecondary}
          className="flex-1 text-text text-sm h-full"
          autoCorrect={false}
          returnKeyType="search"
        />

        {value.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("recipes.clearSearch")}
            onPress={() => onChange("")}
            hitSlop={8}
          >
            <Ionicons
              name="close-circle-outline"
              size={20}
              color={palette.textSecondary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}
