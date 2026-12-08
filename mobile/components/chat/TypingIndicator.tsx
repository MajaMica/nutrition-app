import { useEffect } from "react";
import { View, Text } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  cancelAnimation,
  useReducedMotion,
} from "react-native-reanimated";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";

function TypingDot({ index }: { index: number }) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    if (reducedMotion) {
      opacity.value = 1;
      return;
    }

    opacity.value = withDelay(
      index * 140,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 350 }),
          withTiming(0.35, { duration: 350 })
        ),
        -1,
        false
      )
    );

    return () => cancelAnimation(opacity);
  }, [index, opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors[theme].primary,
        },
        animatedStyle,
      ]}
    />
  );
}

export default function TypingIndicator() {
  const { language } = useTranslation();

  return (
    <View className="flex-row items-center gap-3 py-1">
      <View className="flex-row items-center gap-1">
        {[0, 1, 2].map((index) => (
          <TypingDot key={index} index={index} />
        ))}
      </View>

      <Text className="text-textSecondary text-xs">
        {language === "sr" ? "Razmišljam..." : "Thinking..."}
      </Text>
    </View>
  );
}
