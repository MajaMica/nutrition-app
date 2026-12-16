import { View, Text, TextInput } from "react-native";
import type { TextInputProps } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  unit?: string;
  error?: string;
  keyboardType?: TextInputProps["keyboardType"];
  maxLength?: number;
  secureTextEntry?: boolean;
  autoComplete?: TextInputProps["autoComplete"];
};

export default function FormField({
  label,
  value,
  onChange,
  placeholder,
  unit,
  error,
  keyboardType = "default",
  maxLength,
  secureTextEntry = false,
  autoComplete,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="gap-2">
      <Text className="text-textSecondary text-xs font-medium">
        {label}
      </Text>

      <View
        className="flex-row items-center bg-background rounded-xl border px-3 min-h-12"
        style={{
          borderColor: error ? "#EF4444" : palette.border,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={palette.textSecondary}
          keyboardType={keyboardType}
          maxLength={maxLength}
          secureTextEntry={secureTextEntry}
          autoComplete={autoComplete}
          autoCapitalize={secureTextEntry ? "none" : undefined}
          autoCorrect={secureTextEntry ? false : undefined}
          accessibilityLabel={label}
          className="flex-1 text-text text-base py-3" style={{ minWidth: 0, width: 0 }}
        />

        {unit && (
          <Text className="text-textSecondary text-xs ml-2">
            {unit}
          </Text>
        )}
      </View>

      {error && (
        <Text accessibilityRole="alert" className="text-red-500 text-xs">
          {error}
        </Text>
      )}
    </View>
  );
}
