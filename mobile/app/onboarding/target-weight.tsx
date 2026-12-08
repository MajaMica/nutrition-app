import { useState } from "react";
import { Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingNumberInput } from "../../components/OnboardingNumberInput";

export default function TargetWeightScreen() {
  const { data, updateData } = useOnboarding();
  const [weight, setWeight] = useState(data.targetWeight?.toString() ?? "");
  const { t } = useTranslation();

  const value = parseInt(weight);
  const isValid = !isNaN(value) && value >= 30 && value <= 300;

  const handleContinue = () => {
    if (!isValid) return;
    updateData({ targetWeight: value });
    router.push("/onboarding/activity");
  };

  const handleSkip = () => {
    router.push("/onboarding/activity");
  };

  return (
    <OnboardingLayout
      step={6}
      totalSteps={10}
      title={t("onboarding.targetWeight.title")}
      subtitle={t("onboarding.targetWeight.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!isValid}
    >
      <OnboardingNumberInput
        value={weight}
        onChange={setWeight}
        placeholder="65"
        label={t("onboarding.targetWeight.title")}
        unit="kg"
        min={30}
        max={300}
        icon="flag-outline"
      />

      <Pressable onPress={handleSkip} className="py-3 items-center">
        <Text className="text-textSecondary text-sm">{t("common.skip")}</Text>
      </Pressable>
    </OnboardingLayout>
  );
}