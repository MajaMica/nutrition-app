import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingNumberInput } from "../../components/OnboardingNumberInput";

export default function BirthYearScreen() {
  const { data, updateData } = useOnboarding();
  const [year, setYear] = useState(data.birthYear?.toString() ?? "");
  const { t } = useTranslation();

  const isValid =
    year.length === 4 && parseInt(year) > 1920 && parseInt(year) < 2010;

  const handleContinue = () => {
    if (!isValid) return;
    updateData({ birthYear: parseInt(year) });
    router.push("/onboarding/height");
  };

  return (
    <OnboardingLayout
      step={3}
      totalSteps={10}
      title={t("onboarding.birthYear.title")}
      subtitle={t("onboarding.birthYear.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!isValid}
    >
      <OnboardingNumberInput
        value={year}
        onChange={setYear}
        placeholder="1995"
        label={t("onboarding.birthYear.title")}
        min={1921}
        max={2009}
        icon="calendar-outline"
      />
    </OnboardingLayout>
  );
}