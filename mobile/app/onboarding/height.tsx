import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingNumberInput } from "../../components/OnboardingNumberInput";

export default function HeightScreen() {
  const { data, updateData } = useOnboarding();
  const [height, setHeight] = useState(data.height?.toString() ?? "");
  const { t } = useTranslation();

  const value = parseInt(height);
  const isValid = !isNaN(value) && value >= 100 && value <= 250;

  const handleContinue = () => {
    if (!isValid) return;
    updateData({ height: value });
    router.push("/onboarding/weight");
  };

  return (
    <OnboardingLayout
      step={4}
      totalSteps={10}
      title={t("onboarding.height.title")}
      subtitle={t("onboarding.height.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!isValid}
    >
      <OnboardingNumberInput
        value={height}
        onChange={setHeight}
        placeholder="175"
        label={t("onboarding.height.title")}
        unit="cm"
        min={100}
        max={250}
        icon="resize-outline"
      />
    </OnboardingLayout>
  );
}