import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { useTranslation } from "../../hooks/useTranslation";
import { OnboardingMultiSelect } from "../../components/OnboardingMultiSelect";

const FOODS = [
  "liver",
  "fish",
  "mushrooms",
  "eggplant",
  "onion",
  "garlic",
  "olives",
  "cheese",
  "seafood",
  "broccoli",
];

export default function DislikedFoodsScreen() {
  const { data, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(data.dislikedFoods);
  const { t } = useTranslation();

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    updateData({ dislikedFoods: selected });
    router.push("/onboarding/result");
  };

  return (
    <OnboardingLayout
      step={10}
      totalSteps={10}
      title={t("onboarding.dislikedFoods.title")}
      subtitle={t("onboarding.dislikedFoods.subtitle")}
      onContinue={handleContinue}
    >
      <OnboardingMultiSelect
        options={FOODS.map((id) => ({
          id,
          label: t(`onboardingOptions.dislikedFoods.${id}`),
        }))}
        selected={selected}
        onToggle={toggle}
      />
    </OnboardingLayout>
  );
}