import SvgDefs from "../ui/SvgDefs";
import { useId } from "react";
import { View, Image, StyleSheet } from "react-native";
import Svg, {
  LinearGradient,
  Stop,
  Rect,
} from "react-native-svg";
import { aiColors } from "../../theme/ai";

const portrait = require("../../assets/images/branding/nemanja-ai.webp");

export default function AIPortrait() {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <View
      pointerEvents="none"
      style={styles.container}
      accessible={false}
    >
      <Image
        source={portrait}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <SvgDefs>
            <LinearGradient
              id={gradientId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <Stop
                offset="0%"
                stopColor={aiColors.background}
                stopOpacity={1}
              />
              <Stop
                offset="32%"
                stopColor={aiColors.background}
                stopOpacity={0.92}
              />
              <Stop
                offset="58%"
                stopColor={aiColors.background}
                stopOpacity={0.15}
              />
              <Stop
                offset="100%"
                stopColor={aiColors.background}
                stopOpacity={0}
              />
            </LinearGradient>
          </SvgDefs>

          <Rect
            width="100%"
            height="100%"
            fill={`url(#${gradientId})`}
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: "hidden",
  },
  image: {
    position: "absolute",
    right: 0,
    top: 0,
    width: "100%",
    height: "100%",
  },
});
