import { View, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function ChatBackground() {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessible={false}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 700"
        preserveAspectRatio="xMidYMid slice"
      >
        {Array.from({ length: 12 }, (_, index) => (
          <Path
            key={index}
            d={`M -100 ${100 + index * 32}
                C 80 ${-40 + index * 32},
                280 ${350 + index * 32},
                460 ${100 + index * 32}`}
            stroke={palette.primary}
            strokeWidth={0.8}
            opacity={theme === "dark" ? 0.07 : 0.05}
            fill="none"
          />
        ))}
      </Svg>
    </View>
  );
}
