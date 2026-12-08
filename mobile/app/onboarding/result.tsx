import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import NutritionTargetCard from "../../components/ui/NutritionTargetCard";

function calculateBMR(weight: number, height: number, age: number, gender: string | null) {
  if (gender === "female") {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return 10 * weight + 6.25 * height - 5 * age + 5;
}

function getActivityMultiplier(level: string | null) {
  switch (level) {
    case "sedentary": return 1.2;
    case "light": return 1.375;
    case "active": return 1.55;
    case "very_active": return 1.725;
    default: return 1.2;
  }
}

function getProteinPerKg(goal: string | null) {
  switch (goal) {
    case "lose": return 1.8;
    case "gain": return 1.8;
    case "healthy": return 1.4;
    default: return 1.2;
  }
}

function getMinimumCalories(gender: string | null) {
  return gender === "female" ? 1200 : 1500;
}

export default function ResultScreen() {
  const { data } = useOnboarding();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const actionColor = theme === "dark" ? "#0D0D0D" : "#FFFFFF";

  const currentYear = new Date().getFullYear();
  const age = data.birthYear ? currentYear - data.birthYear : 30;
  const weight = data.weight ?? 70;
  const height = data.height ?? 170;

  const bmr = calculateBMR(weight, height, age, data.gender);
  const tdee = Math.round(bmr * getActivityMultiplier(data.activityLevel));

  let targetCalories = tdee;
  if (data.goal === "lose") targetCalories = tdee - 500;
  if (data.goal === "healthy") targetCalories = tdee - 200;
  if (data.goal === "gain") targetCalories = tdee + 300;

  const minCalories = getMinimumCalories(data.gender);
  if (targetCalories < minCalories) {
    targetCalories = minCalories;
  }

  const proteinPerKg = getProteinPerKg(data.goal);
  const proteinGrams = Math.round(weight * proteinPerKg);
  const proteinCalories = proteinGrams * 4;

  const fatCalories = targetCalories * 0.25;
  const fatGrams = Math.round(fatCalories / 9);

  const carbsCalories = targetCalories - proteinCalories - fatCalories;
  const carbsGrams = Math.max(0, Math.round(carbsCalories / 4));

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
            className="text-xs font-semibold text-primary"
            style={{ letterSpacing: 2 }}
          >
            CHEF NEMANJA
          </Text>

          <View className="w-11 items-end">
            <Ionicons
              name="checkmark-circle-outline"
              size={25}
              color={palette.primary}
            />
          </View>
        </View>

        <View className="flex-row gap-1.5">
          {Array.from({ length: 10 }, (_, index) => (
            <View
              key={index}
              className="flex-1 h-1 rounded-full bg-primary"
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
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text
            className="text-primary text-xs font-semibold mb-3"
            style={{ letterSpacing: 1.5 }}
          >
            {t("onboarding.result.planReady")}
          </Text>

          <Text
            className="text-text font-bold mb-3"
            style={{
              fontSize: 32,
              lineHeight: 38,
              letterSpacing: -1,
            }}
          >
            {t("onboarding.result.title")}
          </Text>

          <Text className="text-textSecondary text-sm leading-6">
            {t("onboarding.result.subtitle")}
          </Text>
        </View>

        <NutritionTargetCard
          calories={targetCalories}
          protein={proteinGrams}
          carbs={carbsGrams}
          fat={fatGrams}
        />

        <View className="flex-row items-center bg-surface border border-border rounded-2xl p-3 gap-3">
          <Image
            source={require("../../assets/images/branding/nemanja-ai.webp")}
            style={{ width: 64, height: 64, borderRadius: 12, flexShrink: 0 }}
            resizeMode="cover"
          />

          <View className="flex-1">
            <Text className="text-text font-bold text-sm mb-1">
              Nemanja AI
            </Text>

            <Text className="text-textSecondary text-xs leading-5">
              {t("onboardingResult.aiDescription")}
            </Text>
          </View>

          <Ionicons
            name="sparkles-outline"
            size={21}
            color={palette.primary}
          />
        </View>

        <Text className="text-textSecondary text-xs leading-5 text-center">
          {t("onboardingResult.disclaimer")}
        </Text>
      </ScrollView>

      <View className="px-6 pt-4 pb-4 border-t border-border">
        <Pressable
          onPress={() => router.replace("/auth/register")}
          accessibilityRole="button"
          className="flex-row items-center bg-primary rounded-2xl px-5 py-4"
        >
          <View className="w-5" />

          <Text
            className="flex-1 text-center text-base font-bold"
            style={{ color: actionColor }}
          >
            {t("onboarding.result.createAccount")}
          </Text>

          <Ionicons
            name="arrow-forward-outline"
            size={21}
            color={actionColor}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
