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
  { id: "all", key: "all", icon: "restaurant-outline" },
  { id: "vegetarian", key: "vegetarian", icon: "nutrition-outline" },
  { id: "vegan", key: "vegan", icon: "leaf-outline" },
  { id: "gluten_free", key: "glutenFree", icon: "ban-outline" },
  { id: "lactose_free", key: "lactoseFree", icon: "water-outline" },
  { id: "no_sugar", key: "noSugar", icon: "remove-circle-outline" },
  { id: "no_pork", key: "noPork", icon: "close-circle-outline" },
  { id: "fasting", key: "fasting", icon: "leaf-outline" },
];

export default function DietTypeScreen() {
  const { data, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string | null>(data.dietType);
  const { t } = useTranslation();

  const handleContinue = () => {
    if (!selected) return;
    updateData({ dietType: selected });
    router.push("/onboarding/allergies");
  };

  return (
    <OnboardingLayout
      step={8}
      totalSteps={10}
      title={t("onboarding.dietType.title")}
      subtitle={t("onboarding.dietType.subtitle")}
      onContinue={handleContinue}
      continueDisabled={!selected}
    >
      {OPTIONS.map((option) => (
        <OptionButton
          key={option.id}
          icon={option.icon}
          label={t(`onboarding.dietType.${option.key}`)}
          selected={selected === option.id}
          onPress={() => setSelected(option.id)}
        />
      ))}
    </OnboardingLayout>
  );
}