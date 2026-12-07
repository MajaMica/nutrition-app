import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type NutritionRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
};

export default function NutritionRing({
  value,
  size = 92,
  strokeWidth = 6,
}: NutritionRingProps) {
  const { theme } = useTheme();
  const palette = colors[theme];

  const progress = Number.isFinite(value)
    ? Math.max(0, Math.min(value, 100))
    : 0;

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(progress),
      }}
    >
      <View style={{ position: "absolute" }}>
        <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={palette.border}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {progress > 0 && (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={palette.primary}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[circumference, circumference]}
            strokeDashoffset={circumference * (1 - progress / 100)}
            rotation={-90}
            originX={center}
            originY={center}
          />
        )}
        </Svg>
      </View>

      <Text
        style={{
          color: palette.text,
          fontSize: size * 0.23,
          fontWeight: "700",
          fontVariant: ["tabular-nums"],
        }}
      >
        {Math.round(progress)}%
      </Text>
    </View>
  );
}
