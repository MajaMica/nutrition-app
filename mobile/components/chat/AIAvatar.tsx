import { useEffect } from "react";
import { Image, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  useReducedMotion,
  Easing,
} from "react-native-reanimated";
import { useIsFocused } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  size?: number;
  processing?: boolean;
};

export default function AIAvatar({
  size = 36,
  processing = false,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(pulse);

    if (!processing || !focused || reducedMotion) {
      pulse.value = 0;
      return;
    }

    pulse.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(0, {
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      false
    );

    return () => cancelAnimation(pulse);
  }, [processing, focused, reducedMotion, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value * 0.55,
    transform: [{ scale: 1 + pulse.value * 0.16 }],
  }));

  return (
    <View
      style={{
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      {processing && !reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1.5,
              borderColor: palette.primary,
            },
            pulseStyle,
          ]}
        />
      )}

      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: processing
            ? palette.primary
            : `${palette.primary}60`,
          backgroundColor: palette.surface,
          overflow: "hidden",
        }}
      >
        <Image
          source={require("../../assets/images/branding/nemanja-ai.webp")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
    </View>
  );
}
