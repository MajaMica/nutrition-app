import { View, Text, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import { parseFoodAmount } from "../../lib/foodAmount";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const presets = [25, 50, 100, 150];

export default function FoodAmountSelector({
  value,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const amount = parseFoodAmount(value);

  function adjust(delta: number) {
    const next = Math.max(1, (amount ?? 0) + delta);
    onChange(String(Number(next.toFixed(2))));
  }

  return (
    <View className="mx-4 mb-4 p-4 bg-surface border border-border rounded-3xl gap-4">
      <Text className="text-text text-sm font-semibold">
        {t("food.amount")}
      </Text>

      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={() => adjust(-10)}
          disabled={amount === null || amount <= 1}
          accessibilityRole="button"
          accessibilityLabel={t("food.decreaseAmount")}
          className="w-11 h-11 rounded-xl border border-border bg-background items-center justify-center"
          style={{ opacity: amount === null || amount <= 1 ? 0.35 : 1 }}
        >
          <Ionicons
            name="remove-outline"
            size={22}
            color={palette.text}
          />
        </Pressable>

        <View className="flex-1 items-center gap-1">
          <TextInput
            value={value}
            onChangeText={onChange}
            keyboardType="decimal-pad"
            selectTextOnFocus
            maxLength={8}
            accessibilityLabel={t("food.amount")}
            placeholder="100"
            placeholderTextColor={palette.textSecondary}
            className="w-full text-text text-3xl font-bold text-center"
          />

          <Text className="text-textSecondary text-xs">
            {t("food.gram")} (g)
          </Text>
        </View>

        <Pressable
          onPress={() => adjust(10)}
          accessibilityRole="button"
          accessibilityLabel={t("food.increaseAmount")}
          className="w-11 h-11 rounded-xl border border-border bg-background items-center justify-center"
        >
          <Ionicons
            name="add-outline"
            size={22}
            color={palette.primary}
          />
        </Pressable>
      </View>

      <View className="flex-row gap-2">
        {presets.map((preset) => {
          const active = amount === preset;

          return (
            <Pressable
              key={preset}
              onPress={() => onChange(String(preset))}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={{
                flex: 1,
                minHeight: 38,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: active
                  ? palette.primary
                  : palette.border,
                backgroundColor: active
                  ? `${palette.primary}15`
                  : palette.background,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: active
                    ? palette.primary
                    : palette.textSecondary,
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                {preset} g
              </Text>
            </Pressable>
          );
        })}
      </View>

      {amount === null && (
        <Text className="text-textSecondary text-xs">
          {t("food.invalidAmount")}
        </Text>
      )}
    </View>
  );
}
