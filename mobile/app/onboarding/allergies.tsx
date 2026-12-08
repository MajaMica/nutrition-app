import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingMultiSelect } from "../../components/OnboardingMultiSelect";

const ALLERGIES = [
  "gluten",
  "lactose",
  "eggs",
  "nuts",
  "peanuts",
  "fish",
  "shellfish",
  "soy",
  "sesame",
  "celery",
];

export default function AllergiesScreen() {
  const { data, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(data.allergies);
  const { t } = useTranslation();

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    updateData({ allergies: selected });
    router.push("/onboarding/disliked-foods");
  };

  return (
    <OnboardingLayout
      step={9}
      totalSteps={10}
      title={t("onboarding.allergies.title")}
      subtitle={t("onboarding.allergies.subtitle")}
      onContinue={handleContinue}
    >
      <OnboardingMultiSelect
        options={ALLERGIES.map((id) => ({
          id,
          label: t(`onboardingOptions.allergies.${id}`),
        }))}
        selected={selected}
        onToggle={toggle}
      />
    </OnboardingLayout>
  );
}