import type { ComponentProps } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { usePreferences } from "../../hooks/usePreferences";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";
import FormSection from "../../components/account/FormSection";
import SelectionCard from "../../components/account/SelectionCard";
import PreferenceChip from "../../components/account/PreferenceChip";
import SaveActionBar from "../../components/account/SaveActionBar";

type DietOption = {
  id: string;
  labelKey: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

const DIET_TYPES: DietOption[] = [
  {
    id: "all",
    labelKey: "onboarding.dietType.all",
    icon: "restaurant-outline",
  },
  {
    id: "vegetarian",
    labelKey: "onboarding.dietType.vegetarian",
    icon: "nutrition-outline",
  },
  {
    id: "vegan",
    labelKey: "onboarding.dietType.vegan",
    icon: "leaf-outline",
  },
  {
    id: "gluten_free",
    labelKey: "onboarding.dietType.glutenFree",
    icon: "shield-checkmark-outline",
  },
  {
    id: "lactose_free",
    labelKey: "onboarding.dietType.lactoseFree",
    icon: "water-outline",
  },
  {
    id: "no_sugar",
    labelKey: "onboarding.dietType.noSugar",
    icon: "remove-circle-outline",
  },
  {
    id: "no_pork",
    labelKey: "onboarding.dietType.noPork",
    icon: "ban-outline",
  },
  {
    id: "fasting",
    labelKey: "onboarding.dietType.fasting",
    icon: "flower-outline",
  },
];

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

const DISLIKED_FOODS = [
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

export default function PreferencesScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  const {
    dietType,
    allergies,
    dislikedFoods,
    loading,
    loadError,
    saving,
    message,
    selectDiet,
    toggleAllergy,
    toggleDisliked,
    save,
    reload,
  } = usePreferences();

  const warningColor =
    theme === "dark" ? "#FBBF24" : "#946200";

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top"]}
    >
      <AccountHeader title={t("account.preferencesTitle")} />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            color={palette.primary}
            size="large"
          />
        </View>
      ) : loadError ? (
        <View className="flex-1 items-center justify-center px-6 gap-4">
          <Ionicons
            name="cloud-offline-outline"
            size={36}
            color={palette.textSecondary}
          />

          <Text className="text-text text-base text-center">
            {t("account.loadError")}
          </Text>

          <Pressable
            onPress={reload}
            className="bg-surface border border-border rounded-xl px-6 py-3"
          >
            <Text className="text-primary font-semibold">
              {t("account.retry")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 24,
            }}
          >
            <FormSection
              title={t("account.dietType")}
              icon="restaurant-outline"
              contained={false}
            >
              {[0, 2, 4, 6].map((start) => (
                <View key={start} className="flex-row gap-2">
                  {DIET_TYPES.slice(start, start + 2).map((diet) => (
                    <SelectionCard
                      key={diet.id}
                      label={t(diet.labelKey)}
                      icon={diet.icon}
                      selected={dietType === diet.id}
                      onPress={() => selectDiet(diet.id)}
                    />
                  ))}
                </View>
              ))}
            </FormSection>

            <FormSection
              title={t("account.allergies")}
              icon="shield-outline"
            >
              <View
                className="flex-row items-start gap-2 p-3 rounded-xl"
                style={{
                  backgroundColor: `${warningColor}10`,
                }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={warningColor}
                />

                <Text
                  className="flex-1 text-xs leading-5"
                  style={{ color: warningColor }}
                >
                  {t("account.allergiesHint")}
                </Text>
              </View>

              <View className="flex-row flex-wrap gap-2">
                {ALLERGIES.map((id) => (
                  <PreferenceChip
                    key={id}
                    label={t(`allergies.${id}`)}
                    selected={allergies.includes(id)}
                    onPress={() => toggleAllergy(id)}
                    variant="warning"
                    disabled={saving}
                  />
                ))}
              </View>
            </FormSection>

            <FormSection
              title={t("account.dislikedFoods")}
              icon="heart-dislike-outline"
            >
              <Text className="text-textSecondary text-xs leading-5">
                {t("account.dislikedFoodsHint")}
              </Text>

              <View className="flex-row flex-wrap gap-2">
                {DISLIKED_FOODS.map((id) => (
                  <PreferenceChip
                    key={id}
                    label={t(`disliked.${id}`)}
                    selected={dislikedFoods.includes(id)}
                    onPress={() => toggleDisliked(id)}
                    disabled={saving}
                  />
                ))}
              </View>
            </FormSection>

            {message && (
              <View
                accessibilityRole="alert"
                className="rounded-2xl border p-4 flex-row items-center gap-3"
                style={{
                  borderColor:
                    message === "success"
                      ? palette.primary
                      : "#EF4444",
                  backgroundColor:
                    message === "success"
                      ? `${palette.primary}10`
                      : "#EF444410",
                }}
              >
                <Ionicons
                  name={
                    message === "success"
                      ? "checkmark-circle-outline"
                      : "alert-circle-outline"
                  }
                  size={22}
                  color={
                    message === "success"
                      ? palette.primary
                      : "#EF4444"
                  }
                />

                <Text className="flex-1 text-text text-sm">
                  {t(
                    message === "success"
                      ? "account.preferencesSaved"
                      : "account.saveError"
                  )}
                </Text>
              </View>
            )}
          </ScrollView>

          <SaveActionBar saving={saving} onSave={save} />
        </>
      )}
    </SafeAreaView>
  );
}
