import { useEffect, useState } from "react";
import { AppState, View, StyleSheet } from "react-native";
import { useIsFocused } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { aiColors } from "../../theme/ai";

export default function AIStatus() {
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(
    AppState.currentState === "active"
  );

  const pulse = useSharedValue(0);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (state) => setActive(state === "active")
    );

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    cancelAnimation(pulse);
    pulse.value = 0;

    if (!focused || !active || reducedMotion) return;

    pulse.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 1200,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(0, { duration: 400 })
      ),
      -1,
      false
    );

    return () => cancelAnimation(pulse);
  }, [focused, active, reducedMotion, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: (1 - pulse.value) * 0.65,
    transform: [{ scale: 1 + pulse.value * 2.6 }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.halo, animatedStyle]} />
      <View style={styles.dot} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 4,
    height: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: aiColors.primary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: aiColors.primary,
  },
});
