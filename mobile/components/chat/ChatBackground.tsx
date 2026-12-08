import { createElement, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  Ellipse,
  Path,
} from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
  useReducedMotion,
  Easing,
} from "react-native-reanimated";
import { useIsFocused } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  processing?: boolean;
  active?: boolean;
};

function AmbientGlow({
  color,
  id,
}: {
  color: string;
  id: string;
}) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 400">
      {createElement(
        Defs,
        null,
        createElement(
          RadialGradient,
          {
            id,
            cx: "50%",
            cy: "50%",
            rx: "50%",
            ry: "50%",
          },
          createElement(Stop, {
            offset: "0%",
            stopColor: color,
            stopOpacity: 0.85,
          }),
          createElement(Stop, {
            offset: "35%",
            stopColor: color,
            stopOpacity: 0.45,
          }),
          createElement(Stop, {
            offset: "70%",
            stopColor: color,
            stopOpacity: 0.12,
          }),
          createElement(Stop, {
            offset: "100%",
            stopColor: color,
            stopOpacity: 0,
          })
        )
      )}
      <Ellipse
        cx={200}
        cy={200}
        rx={200}
        ry={200}
        fill={`url(#${id})`}
      />
    </Svg>
  );
}

export default function ChatBackground({
  processing = false,
  active = false,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];
  const dark = theme === "dark";
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();

  const flow = useSharedValue(0);
  const intensity = useSharedValue(0.65);

  useEffect(() => {
    cancelAnimation(flow);

    if (!active || !focused || reducedMotion) {
      flow.value = 0;
      return;
    }

    flow.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(0, {
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      false
    );

    return () => cancelAnimation(flow);
  }, [active, focused, reducedMotion, flow]);

  useEffect(() => {
    cancelAnimation(intensity);

    const target = processing ? 1 : 0.65;

    intensity.value =
      reducedMotion || !focused || !active
        ? target
        : withTiming(target, {
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
          });

    return () => cancelAnimation(intensity);
  }, [processing, focused, reducedMotion, active, intensity]);

  const upperGlow = useAnimatedStyle(() => ({
    opacity: intensity.value * (dark ? 0.55 : 0.28),
    transform: [
      { translateX: flow.value * 65 },
      { translateY: flow.value * 45 },
      { scale: 1 + flow.value * 0.18 },
    ],
  }));

  const lowerGlow = useAnimatedStyle(() => ({
    opacity: intensity.value * (dark ? 0.45 : 0.22),
    transform: [
      { translateX: flow.value * -45 },
      { translateY: flow.value * -65 },
      { scale: 1.15 - flow.value * 0.15 },
    ],
  }));

  if (!active) {
    return (
      <View
        pointerEvents="none"
        accessible={false}
        style={StyleSheet.absoluteFill}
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
              opacity={dark ? 0.07 : 0.05}
              fill="none"
            />
          ))}
        </Svg>
      </View>
    );
  }

  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={styles.container}
    >
      <Animated.View style={[styles.upper, upperGlow]}>
        <AmbientGlow
          id="ambient-upper"
          color={dark ? "#456524" : "#B7D99A"}
        />
      </Animated.View>

      <Animated.View style={[styles.lower, lowerGlow]}>
        <AmbientGlow
          id="ambient-lower"
          color={dark ? "#58782B" : "#D0E6B8"}
        />
      </Animated.View>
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
  upper: {
    position: "absolute",
    width: 440,
    height: 440,
    top: -110,
    left: -190,
  },
  lower: {
    position: "absolute",
    width: 480,
    height: 480,
    bottom: -160,
    right: -210,
  },
});
