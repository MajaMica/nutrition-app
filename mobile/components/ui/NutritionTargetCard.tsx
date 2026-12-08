import { View, Text, useWindowDimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

type Props = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export default function NutritionTargetCard({
  calories,
  protein,
  carbs,
  fat,
}: Props) {
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const { width } = useWindowDimensions();
  const palette = colors[theme];

  const size = Math.min(220, Math.max(120, width - 100));
  const strokeWidth = 9;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const macros = [
    {
      key: "protein",
      value: protein,
      energy: Math.max(0, protein * 4),
      color: palette.primary,
    },
    {
      key: "carbs",
      value: carbs,
      energy: Math.max(0, carbs * 4),
      color: "#819D59",
    },
    {
      key: "fat",
      value: fat,
      energy: Math.max(0, fat * 9),
      color: "#52643B",
    },
  ];

  const totalEnergy = macros.reduce(
    (sum, macro) => sum + macro.energy,
    0
  );

  const activeMacros = macros.filter(
    (macro) => macro.energy > 0
  );

  return (
    <View className="bg-surface border border-border rounded-3xl p-5">
      <View className="items-center mb-5">
        <View
          style={{
            width: size,
            height: size,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{ position: "absolute" }}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <Svg width={size} height={size}>
              <Circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={palette.border}
                strokeWidth={strokeWidth}
              />

              {activeMacros.map((macro, index) => {
                const length =
                  (macro.energy / totalEnergy) * circumference;

                const offset =
                  activeMacros
                    .slice(0, index)
                    .reduce((sum, item) => sum + item.energy, 0) /
                  totalEnergy *
                  circumference;

                const gap = Math.min(12, length * 0.2);

                return (
                  <Circle
                    key={macro.key}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={macro.color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="butt"
                    strokeDasharray={[
                      length - gap,
                      circumference - length + gap,
                    ]}
                    strokeDashoffset={-offset}
                    transform={`rotate(-90 ${center} ${center})`}
                  />
                );
              })}
            </Svg>
          </View>

          <Text className="text-textSecondary text-xs mb-2">
            {t("onboarding.result.dailyCalories")}
          </Text>

          <Text
            className="text-text font-bold"
            style={{
              fontSize: size * 0.2,
              fontVariant: ["tabular-nums"],
              letterSpacing: -1,
            }}
          >
            {calories.toLocaleString(
              language === "sr" ? "sr-RS" : "en-US"
            )}
          </Text>

          <Text className="text-primary text-sm font-medium mt-1">
            {t("onboarding.result.kcal")}
          </Text>
        </View>
      </View>

      <View className="flex-row border-t border-border pt-4">
        {macros.map((macro) => (
          <View key={macro.key} className="flex-1 items-center gap-2">
            <View className="flex-row items-center gap-1.5">
              <View
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: macro.color }}
              />

              <Text className="text-textSecondary text-xs">
                {t(`onboarding.result.${macro.key}`)}
              </Text>
            </View>

            <Text
              className="text-text text-lg font-bold"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {macro.value} g
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
