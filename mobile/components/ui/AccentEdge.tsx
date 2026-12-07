import SvgDefs from "./SvgDefs";
import { View, StyleSheet } from "react-native";
import Svg, {
  LinearGradient,
  Stop,
  Path,
} from "react-native-svg";
import { useId } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function AccentEdge() {
  const { theme } = useTheme();
  const palette = colors[theme];
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <View
      pointerEvents="none"
      style={styles.overlay}
      accessible={false}
    >
      <Svg width={200} height={110} viewBox="0 0 200 110">
        <SvgDefs>
          <LinearGradient
            id={gradientId}
            x1="0%"
            y1="0%"
            x2="85%"
            y2="85%"
          >
            <Stop
              offset="0%"
              stopColor={palette.primary}
              stopOpacity={0.8}
            />
            <Stop
              offset="45%"
              stopColor={palette.primary}
              stopOpacity={0.22}
            />
            <Stop
              offset="100%"
              stopColor={palette.primary}
              stopOpacity={0}
            />
          </LinearGradient>
        </SvgDefs>

        <Path
          d="M 1 109 V 24 Q 1 1 24 1 H 199"
          stroke={`url(#${gradientId})`}
          strokeWidth={1.5}
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: -1,
    left: -1,
    zIndex: 1,
  },
});
