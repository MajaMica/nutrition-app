import { useState } from "react";
import { router } from "expo-router";
import { useOnboarding } from "../../contexts/OnboardingContext";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { OptionButton } from "../../components/OptionButton";
import { useTranslation } from "../../hooks/useTranslation";
import { Ionicons } from "@expo/vector-icons";

const OPTIONS: {
  id: string;
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: "male", key: "male", icon: "male-outline" },
  { id: "female", key: "female", icon: "female-outline" },
  { id: "other", key: "other", icon: "person-outline" },
];

export default function GenderScreen() {
  const { data, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string | null>(data.gender);
  const { t } = useTranslation();

  const handleContinue = () => {
    if (!selected) return;
    updateData({ gender: selected });
    router.push("/onboarding/birth-year");
  };

  return (
    <OnboardingLayout
      step={2}
      totalSteps={10}
      title={t("onboarding.gender.title")}
      subtitle={t("onboarding.gender.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!selected}
    >
      {OPTIONS.map((option) => (
        <OptionButton
          key={option.id}
          icon={option.icon}
          label={t(`onboarding.gender.${option.key}`)}
          selected={selected === option.id}
          onPress={() => setSelected(option.id)}
        />
      ))}
    </OnboardingLayout>
  );
}