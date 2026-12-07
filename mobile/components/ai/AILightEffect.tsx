import SvgDefs from "../ui/SvgDefs";
import { useEffect, useState, useId } from "react";
import { AppState, View, StyleSheet } from "react-native";
import { useIsFocused } from "expo-router";
import Svg, { LinearGradient, Stop, Rect } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
  withRepeat,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { aiColors } from "../../theme/ai";

export default function AILightEffect() {
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [active, setActive] = useState(
    AppState.currentState === "active"
  );
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (state) => setActive(state === "active")
    );

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    cancelAnimation(progress);
    progress.value = 0;

    if (!focused || !active || reducedMotion || width <= 0) return;

    progress.value = withRepeat(
      withTiming(1, {
        duration: 6500,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    return () => cancelAnimation(progress);
  }, [focused, active, reducedMotion, width, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: -120 + progress.value * (width + 120),
      },
    ],
  }));

  if (reducedMotion) return null;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={styles.container}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.beam, animatedStyle]}>
        <Svg width={120} height={3}>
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
                stopColor={aiColors.primary}
                stopOpacity={0}
              />
              <Stop
                offset="50%"
                stopColor={aiColors.primary}
                stopOpacity={0.9}
              />
              <Stop
                offset="100%"
                stopColor={aiColors.primary}
                stopOpacity={0}
              />
            </LinearGradient>
          </SvgDefs>

          <Rect
            width={120}
            height={2}
            fill={`url(#${gradientId})`}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: "55%",
    right: 16,
    height: 3,
    overflow: "hidden",
    zIndex: 3,
  },
  beam: {
    width: 120,
    height: 3,
  },
});
