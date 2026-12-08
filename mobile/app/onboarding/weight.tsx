import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingNumberInput } from "../../components/OnboardingNumberInput";

export default function WeightScreen() {
  const { data, updateData } = useOnboarding();
  const [weight, setWeight] = useState(data.weight?.toString() ?? "");
  const { t } = useTranslation();

  const value = parseInt(weight);
  const isValid = !isNaN(value) && value >= 30 && value <= 300;

  const handleContinue = () => {
    if (!isValid) return;
    updateData({ weight: value });
    router.push("/onboarding/target-weight");
  };

  return (
    <OnboardingLayout
      step={5}
      totalSteps={10}
      title={t("onboarding.weight.title")}
      subtitle={t("onboarding.weight.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!isValid}
    >
      <OnboardingNumberInput
        value={weight}
        onChange={setWeight}
        placeholder="70"
        label={t("onboarding.weight.title")}
        unit="kg"
        min={30}
        max={300}
        icon="scale-outline"
      />
    </OnboardingLayout>
  );
}