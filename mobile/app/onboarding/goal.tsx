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
  { id: "lose", key: "lose", icon: "trending-down-outline" },
  { id: "healthy", key: "healthy", icon: "leaf-outline" },
  { id: "maintain", key: "maintain", icon: "scale-outline" },
  { id: "gain", key: "gain", icon: "barbell-outline" },
];

export default function GoalScreen() {
  const { data, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string | null>(data.goal);
  const { t } = useTranslation();

  const handleContinue = () => {
    if (!selected) return;
    updateData({ goal: selected });
    router.push("/onboarding/gender");
  };

  return (
    <OnboardingLayout
      step={1}
      totalSteps={10}
      title={t("onboarding.goal.title")}
      subtitle={t("onboarding.goal.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!selected}
    >
      {OPTIONS.map((option) => (
        <OptionButton
          key={option.id}
          icon={option.icon}
          label={t(`onboarding.goal.${option.key}`)}
          description={t(`onboarding.goal.${option.key}Desc`)}
          selected={selected === option.id}
          onPress={() => setSelected(option.id)}
        />
      ))}
    </OnboardingLayout>
  );
}