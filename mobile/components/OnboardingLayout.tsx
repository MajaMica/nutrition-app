import { ReactNode } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../hooks/useTranslation";
import { useTheme } from "../contexts/ThemeContext";
import { colors } from "../theme/tokens";

type Props = {
  step: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  onContinue: () => void;
  continueDisabled?: boolean;
};

export function OnboardingLayout({
  step,
  totalSteps,
  title,
  subtitle,
  children,
  onContinue,
  continueDisabled = false,
}: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const actionColor = theme === "dark" ? "#0D0D0D" : "#FFFFFF";

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-3 pb-4">
        <View className="flex-row items-center justify-between mb-4">
          <Pressable
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace("/")
            }
            accessibilityRole="button"
            accessibilityLabel={t("common.back")}
            className="w-11 h-11 rounded-2xl bg-surface border border-border items-center justify-center"
          >
            <Ionicons
              name="arrow-back-outline"
              size={22}
              color={palette.text}
            />
          </Pressable>

          <Text
            className="text-xs font-semibold"
            style={{
              color: palette.primary,
              letterSpacing: 2,
            }}
          >
            CHEF NEMANJA
          </Text>

          <Text className="text-textSecondary text-xs font-medium">
            <Text className="text-text font-bold">
              {String(step).padStart(2, "0")}
            </Text>
            {" / "}
            {String(totalSteps).padStart(2, "0")}
          </Text>
        </View>

        <View
          className="flex-row gap-1.5"
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: totalSteps,
            now: step,
          }}
        >
          {Array.from({ length: totalSteps }, (_, index) => (
            <View
              key={index}
              className="flex-1 rounded-full"
              style={{
                height: 4,
                backgroundColor:
                  index < step ? palette.primary : palette.border,
                opacity: index < step - 1 ? 0.55 : 1,
              }}
            />
          ))}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 8,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-5">
          <Text
            className="text-text font-bold mb-3"
            style={{
              fontSize: 32,
              lineHeight: 38,
              letterSpacing: -1,
            }}
          >
            {title}
          </Text>

          {subtitle && (
            <Text className="text-textSecondary text-sm leading-6">
              {subtitle}
            </Text>
          )}
        </View>

        <View className="gap-3">{children}</View>
      </ScrollView>

      <View className="px-6 pt-4 pb-4 border-t border-border">
        <Pressable
          onPress={onContinue}
          disabled={continueDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: continueDisabled }}
          className="flex-row items-center rounded-2xl px-5 py-4"
          style={{
            backgroundColor: continueDisabled
              ? palette.surface
              : palette.primary,
          }}
        >
          <View className="w-5" />

          <Text
            className="flex-1 text-center text-base font-bold"
            style={{
              color: continueDisabled
                ? palette.textSecondary
                : actionColor,
            }}
          >
            {t("common.continue")}
          </Text>

          <Ionicons
            name="arrow-forward-outline"
            size={21}
            color={
              continueDisabled
                ? palette.textSecondary
                : actionColor
            }
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
