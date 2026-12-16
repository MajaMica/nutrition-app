import { useRef, useState } from "react";
import { View, Text, ScrollView, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "../../hooks/useTranslation";
import { changePassword } from "../../lib/auth";
import AccountHeader from "../../components/account/AccountHeader";
import FormSection from "../../components/account/FormSection";
import FormField from "../../components/account/FormField";
import SaveActionBar from "../../components/account/SaveActionBar";

export default function SecurityScreen() {
  const { t } = useTranslation();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<"success" | "error" | null>(null);

  const pending = useRef(false);

  const mismatch =
    confirmation.length > 0 && confirmation !== newPassword;

  const samePassword =
    newPassword.length > 0 && newPassword === currentPassword;

  const isValid =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    confirmation === newPassword &&
    !samePassword;

  async function handleSave() {
    if (!isValid || pending.current) return;

    pending.current = true;
    setSaving(true);
    setMessage(null);
    Keyboard.dismiss();

    try {
      await changePassword(currentPassword, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      setMessage("success");
    } catch {
      setMessage("error");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top"]}
    >
      <AccountHeader title={t("account.security.title")} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-textSecondary text-sm mb-6">
          {t("account.security.description")}
        </Text>

        <FormSection
          title={t("account.security.submit")}
          icon="shield-checkmark-outline"
        >
          <FormField
            label={t("account.security.currentPassword")}
            value={currentPassword}
            onChange={(value) => {
              if (pending.current) return;
              setCurrentPassword(value);
              setMessage(null);
            }}
            secureTextEntry
            autoComplete="current-password"
          />

          <View className="h-px bg-border my-1" />

          <FormField
            label={t("account.security.newPassword")}
            value={newPassword}
            onChange={(value) => {
              if (pending.current) return;
              setNewPassword(value);
              setMessage(null);
            }}
            secureTextEntry
            autoComplete="new-password"
            error={samePassword
              ? t("account.security.samePassword")
              : undefined}
          />

          <Text className="text-textSecondary text-xs">
            {t("account.security.passwordHint")}
          </Text>

          <FormField
            label={t("account.security.confirmPassword")}
            value={confirmation}
            onChange={(value) => {
              if (pending.current) return;
              setConfirmation(value);
              setMessage(null);
            }}
            secureTextEntry
            autoComplete="new-password"
            error={mismatch
              ? t("account.security.passwordMismatch")
              : undefined}
          />
        </FormSection>

        {message && (
          <View className="bg-surface border border-border rounded-2xl p-4">
            <Text
              accessibilityRole="alert"
              className={message === "success"
                ? "text-primary text-sm"
                : "text-red-500 text-sm"}
            >
              {t(`account.security.${message}`)}
            </Text>
          </View>
        )}
      </ScrollView>

      <SaveActionBar
        saving={saving}
        disabled={!isValid}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
}
