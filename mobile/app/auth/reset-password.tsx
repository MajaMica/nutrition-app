import { useRef, useState } from "react";
import { View, Text, ScrollView, Keyboard, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "../../hooks/useTranslation";
import { useAuth } from "../../contexts/AuthContext";
import { updatePassword, signOut } from "../../lib/auth";
import FormField from "../../components/account/FormField";
import FormSection from "../../components/account/FormSection";
import SaveActionBar from "../../components/account/SaveActionBar";

export default function ResetPasswordScreen() {
  const { t } = useTranslation();
  const {
    isRecovering,
    isAuthenticated,
    dismissRecovery,
    setPasswordResetCompleted,
  } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [updated, setUpdated] = useState(false);

  const pending = useRef(false);

  const mismatch =
    confirmation.length > 0 && confirmation !== password;

  const isValid =
    isRecovering &&
    isAuthenticated &&
    password.length >= 8 &&
    password === confirmation;

  async function handleSave() {
    if ((!isValid && !updated) || pending.current) return;
    if (!isRecovering || !isAuthenticated) return;

    pending.current = true;
    setSaving(true);
    setError(false);
    Keyboard.dismiss();

    try {
      if (!updated) {
        await updatePassword(password);
        setUpdated(true);
        setPassword("");
        setConfirmation("");
      }

      setPasswordResetCompleted(true);
      await signOut();
    } catch {
      setPasswordResetCompleted(false);
      setError(true);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 48,
          paddingBottom: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-text text-3xl font-bold mb-3">
          {t("account.security.resetTitle")}
        </Text>

        <Text className="text-textSecondary text-base mb-8">
          {t("account.security.resetDescription")}
        </Text>

        {isRecovering && isAuthenticated ? (
          <>
            {!updated && (
              <FormSection
                title={t("account.security.newPassword")}
                icon="lock-closed-outline"
              >
                <FormField
                  label={t("account.security.newPassword")}
                  value={password}
                  onChange={(value) => {
                    if (!pending.current) setPassword(value);
                  }}
                  secureTextEntry
                  autoComplete="new-password"
                />

                <Text className="text-textSecondary text-xs">
                  {t("account.security.passwordHint")}
                </Text>

                <FormField
                  label={t("account.security.confirmPassword")}
                  value={confirmation}
                  onChange={(value) => {
                    if (!pending.current) setConfirmation(value);
                  }}
                  secureTextEntry
                  autoComplete="new-password"
                  error={mismatch
                    ? t("account.security.passwordMismatch")
                    : undefined}
                />
              </FormSection>
            )}

            {updated && (
              <Text className="text-primary text-sm mb-4">
                {t("account.security.success")}
              </Text>
            )}

            {error && (
              <Text
                accessibilityRole="alert"
                className="text-red-500 text-sm"
              >
                {t(updated
                  ? "profile.logoutError"
                  : "account.security.error")}
              </Text>
            )}
          </>
        ) : (
          <View className="bg-surface rounded-2xl border border-border p-4">
            <Text className="text-textSecondary text-sm">
              {t("account.security.invalidLink")}
            </Text>

            <Pressable
              onPress={dismissRecovery}
              accessibilityRole="button"
              className="mt-4 py-3"
            >
              <Text className="text-primary font-semibold">
                {t("auth.recovery.backToLogin")}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {isRecovering && isAuthenticated && (
        <SaveActionBar
          saving={saving}
          disabled={!isValid && !updated}
          onSave={handleSave}
        />
      )}
    </SafeAreaView>
  );
}
