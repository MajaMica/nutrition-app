import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { colors } from "../../theme/tokens";

type Props = {
  mode: "dark" | "light";
};

export default function ThemePreview({ mode }: Props) {
  const palette = colors[mode];

  return (
    <View
      accessible={false}
      className="rounded-2xl border p-3 gap-3"
      style={{
        backgroundColor: palette.background,
        borderColor: palette.border,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View
          className="h-2 w-24 rounded-full"
          style={{ backgroundColor: palette.text }}
        />

        <View
          className="w-5 h-5 rounded-full"
          style={{ backgroundColor: palette.surface }}
        />
      </View>

      <View className="flex-row gap-2">
        <View
          className="flex-1 rounded-xl items-center justify-center"
          style={{
            height: 82,
            backgroundColor: palette.surface,
          }}
        >
          <Svg width={58} height={58} viewBox="0 0 58 58">
            <Circle
              cx={29}
              cy={29}
              r={22}
              stroke={palette.border}
              strokeWidth={5}
              fill="none"
            />

            <Circle
              cx={29}
              cy={29}
              r={22}
              stroke={palette.primary}
              strokeWidth={5}
              strokeDasharray="100 139"
              strokeLinecap="round"
              transform="rotate(-90 29 29)"
              fill="none"
            />
          </Svg>
        </View>

        <View className="flex-1 gap-2">
          {[0, 1].map((item) => (
            <View
              key={item}
              className="flex-1 rounded-xl px-3 justify-center gap-2"
              style={{ backgroundColor: palette.surface }}
            >
              <View
                className="h-1.5 w-3/4 rounded-full"
                style={{ backgroundColor: palette.textSecondary }}
              />

              <View
                className="h-1 w-1/2 rounded-full"
                style={{ backgroundColor: palette.primary }}
              />
            </View>
          ))}
        </View>
      </View>

      <View
        className="flex-row items-center justify-around rounded-xl py-2"
        style={{ backgroundColor: palette.surface }}
      >
        <Ionicons name="home" size={17} color={palette.primary} />
        <Ionicons name="book-outline" size={17} color={palette.textSecondary} />
        <Ionicons name="calendar-outline" size={17} color={palette.textSecondary} />
        <Ionicons name="nutrition-outline" size={17} color={palette.textSecondary} />
        <Ionicons name="person-outline" size={17} color={palette.textSecondary} />
      </View>
    </View>
  );
}
