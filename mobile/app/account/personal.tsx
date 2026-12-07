import type { ComponentProps } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { usePersonalProfile } from "../../hooks/usePersonalProfile";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";
import AccountHeader from "../../components/account/AccountHeader";
import FormSection from "../../components/account/FormSection";
import FormField from "../../components/account/FormField";
import SelectionCard from "../../components/account/SelectionCard";
import SaveActionBar from "../../components/account/SaveActionBar";

type Option = {
  id: string;
  labelKey: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

const GENDERS = [
  { id: "male", labelKey: "account.genderMale" },
  { id: "female", labelKey: "account.genderFemale" },
  { id: "other", labelKey: "account.genderOther" },
];

const ACTIVITIES: Option[] = [
  {
    id: "sedentary",
    labelKey: "onboarding.activity.sedentary",
    icon: "desktop-outline",
  },
  {
    id: "light",
    labelKey: "onboarding.activity.light",
    icon: "walk-outline",
  },
  {
    id: "active",
    labelKey: "onboarding.activity.active",
    icon: "bicycle-outline",
  },
  {
    id: "very_active",
    labelKey: "onboarding.activity.veryActive",
    icon: "barbell-outline",
  },
];

const GOALS: Option[] = [
  {
    id: "lose",
    labelKey: "onboarding.goal.lose",
    icon: "trending-down-outline",
  },
  {
    id: "healthy",
    labelKey: "onboarding.goal.healthy",
    icon: "leaf-outline",
  },
  {
    id: "maintain",
    labelKey: "onboarding.goal.maintain",
    icon: "scale-outline",
  },
  {
    id: "gain",
    labelKey: "onboarding.goal.gain",
    icon: "trending-up-outline",
  },
];

function OptionGrid({
  options,
  value,
  onChange,
}: {
  options: Option[];
  value: string | null;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <View className="gap-2">
      {[0, 2].map((start) => (
        <View key={start} className="flex-row gap-2">
          {options.slice(start, start + 2).map((option) => (
            <SelectionCard
              key={option.id}
              label={t(option.labelKey)}
              icon={option.icon}
              selected={value === option.id}
              onPress={() => onChange(option.id)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export default function PersonalInfoScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  const {
    form,
    loading,
    loadError,
    saving,
    errors,
    message,
    updateField,
    save,
    reload,
  } = usePersonalProfile();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <AccountHeader title={t("account.personalTitle")} />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={palette.primary} size="large" />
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
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          >
            <FormSection
              title={t("account.basicInfo")}
              icon="person-outline"
            >
              <FormField
                label={t("account.name")}
                value={form.name}
                onChange={(value) => updateField("name", value)}
                placeholder={t("account.namePlaceholder")}
              />

              <FormField
                label={t("account.birthYear")}
                value={form.birthYear}
                onChange={(value) => updateField("birthYear", value)}
                placeholder="1995"
                keyboardType="number-pad"
                maxLength={4}
                error={errors.birthYear ? t(errors.birthYear) : undefined}
              />

              <View className="gap-2">
                <Text className="text-textSecondary text-xs font-medium">
                  {t("account.gender")}
                </Text>

                <View className="flex-row flex-wrap gap-2">
                  {GENDERS.map((gender) => {
                    const selected = form.gender === gender.id;

                    return (
                      <Pressable
                        key={gender.id}
                        onPress={() => updateField("gender", gender.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        className="px-3 py-3 rounded-xl border"
                        style={{
                          borderColor: selected
                            ? palette.primary
                            : palette.border,
                          backgroundColor: selected
                            ? `${palette.primary}12`
                            : palette.background,
                        }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{
                            color: selected
                              ? palette.primary
                              : palette.text,
                          }}
                        >
                          {t(gender.labelKey)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </FormSection>

            <FormSection
              title={t("account.bodyMeasurements")}
              icon="body-outline"
            >
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <FormField
                    label={t("account.heightLabel")}
                    value={form.height}
                    onChange={(value) => updateField("height", value)}
                    placeholder="175"
                    unit="cm"
                    keyboardType="number-pad"
                    maxLength={3}
                    error={errors.height ? t(errors.height) : undefined}
                  />
                </View>

                <View className="flex-1">
                  <FormField
                    label={t("account.weightLabel")}
                    value={form.weight}
                    onChange={(value) => updateField("weight", value)}
                    placeholder="70"
                    unit="kg"
                    keyboardType="decimal-pad"
                    error={errors.weight ? t(errors.weight) : undefined}
                  />
                </View>
              </View>

              <FormField
                label={t("account.targetWeightLabel")}
                value={form.targetWeight}
                onChange={(value) => updateField("targetWeight", value)}
                placeholder="65"
                unit="kg"
                keyboardType="decimal-pad"
                error={
                  errors.targetWeight
                    ? t(errors.targetWeight)
                    : undefined
                }
              />
            </FormSection>

            <FormSection
              title={t("account.activityLevel")}
              icon="pulse-outline"
              contained={false}
            >
              <OptionGrid
                options={ACTIVITIES}
                value={form.activityLevel}
                onChange={(value) => updateField("activityLevel", value)}
              />
            </FormSection>

            <FormSection
              title={t("onboarding.goal.title")}
              icon="flag-outline"
              contained={false}
            >
              <OptionGrid
                options={GOALS}
                value={form.goal}
                onChange={(value) => updateField("goal", value)}
              />
            </FormSection>

            {Object.keys(errors).some(
              (key) => errors[key as keyof typeof errors]
            ) && (
              <Text accessibilityRole="alert" className="text-red-500 text-sm mb-4">
                {t("account.validationError")}
              </Text>
            )}

            {message && (
              <View
                accessibilityRole="alert"
                className="rounded-2xl border p-4 flex-row items-center gap-3"
                style={{
                  borderColor:
                    message === "success" ? palette.primary : "#EF4444",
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
                    message === "success" ? palette.primary : "#EF4444"
                  }
                />

                <Text className="flex-1 text-text text-sm">
                  {t(
                    message === "success"
                      ? "account.saved"
                      : "account.saveError"
                  )}
                </Text>
              </View>
            )}
          </ScrollView>

          <SaveActionBar saving={saving} onSave={save} />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
