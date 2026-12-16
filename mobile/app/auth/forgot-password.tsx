import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { requestPasswordReset } from "../../lib/auth";
import { verifyRecoveryCode } from "../../lib/passwordRecovery";

const RESEND_DELAY = 60;

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [remaining, setRemaining] = useState(0);

  const pending = useRef(false);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email.trim()
  );

  const validCode = /^\d{8}$/.test(code);

  useEffect(() => {
    if (!resendAt) return;

    function tick() {
      setRemaining(
        Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
      );
    }

    tick();

    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [resendAt]);

  async function sendCode() {
    if (!validEmail || pending.current) return;
    if (sent && Date.now() < resendAt) return;

    pending.current = true;
    setLoading(true);
    setError(null);
    Keyboard.dismiss();

    try {
      await requestPasswordReset(email);

      setCode("");
      setSent(true);
      setRemaining(RESEND_DELAY);
      setResendAt(Date.now() + RESEND_DELAY * 1000);
    } catch {
      setError("auth.recovery.error");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  async function verifyCode() {
    if (!sent || !validCode || pending.current) return;

    pending.current = true;
    setLoading(true);
    setError(null);
    Keyboard.dismiss();

    try {
      await verifyRecoveryCode(email, code);
    } catch {
      setError("auth.recovery.invalidCode");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  function changeEmail() {
    if (pending.current) return;

    setSent(false);
    setCode("");
    setError(null);
  }

  const canSubmit = sent ? validCode : validEmail;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingTop: 48,
          paddingBottom: 32,
          justifyContent: "space-between",
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <Pressable
            onPress={() => router.replace("/auth/login")}
            disabled={loading}
            className="mb-8"
          >
            <Text className="text-textSecondary text-sm">
              {t("auth.recovery.backToLogin")}
            </Text>
          </Pressable>

          <Text className="text-text text-3xl font-bold mb-3">
            {t(sent
              ? "auth.recovery.sentTitle"
              : "auth.recovery.title")}
          </Text>

          <Text className="text-textSecondary text-base mb-8">
            {t(sent
              ? "auth.recovery.sentDescription"
              : "auth.recovery.subtitle")}
          </Text>

          {!sent ? (
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <Text className="text-textSecondary text-xs mb-1">
                {t("auth.login.email")}
              </Text>

              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError(null);
                }}
                placeholder={t("auth.login.emailPlaceholder")}
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                className="text-text text-base"
              />
            </View>
          ) : (
            <>
              <Text className="text-text font-semibold mb-2">
                {email.trim()}
              </Text>

              <Pressable
                onPress={changeEmail}
                disabled={loading}
                className="mb-6 py-2"
              >
                <Text className="text-primary text-sm">
                  {t("auth.recovery.changeEmail")}
                </Text>
              </Pressable>

              <View className="bg-surface rounded-2xl p-5 border border-border">
                <Text className="text-textSecondary text-xs text-center mb-4">
                  {t("auth.recovery.codeLabel")}
                </Text>

                <TextInput
                  value={code}
                  onChangeText={(value) => {
                    setCode(value.replace(/\D/g, "").slice(0, 8));
                    setError(null);
                  }}
                  accessibilityLabel={t("auth.recovery.codeLabel")}
                  placeholder="00000000"
                  placeholderTextColor="#666"
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  autoCorrect={false}
                  maxLength={8}
                  editable={!loading}
                  className="text-text text-3xl font-bold text-center"
                  style={{ letterSpacing: 5 }}
                />
              </View>

              <Pressable
                onPress={sendCode}
                disabled={loading || remaining > 0}
                className="mt-5 py-3 items-center"
              >
                <Text className={
                  remaining > 0 || loading
                    ? "text-textSecondary text-sm"
                    : "text-primary text-sm font-semibold"
                }>
                  {remaining > 0
                    ? `${t("auth.recovery.resendIn")} ${remaining}s`
                    : t("auth.recovery.resend")}
                </Text>
              </Pressable>
            </>
          )}

          {error && (
            <Text
              accessibilityRole="alert"
              className="text-red-500 text-sm mt-4"
            >
              {t(error)}
            </Text>
          )}
        </View>

        <Pressable
          onPress={sent ? verifyCode : sendCode}
          disabled={!canSubmit || loading}
          className={`mt-8 py-4 rounded-2xl items-center ${
            canSubmit && !loading ? "bg-primary" : "bg-surface"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#B3FF47" />
          ) : (
            <Text className={`text-base font-bold ${
              canSubmit ? "text-black" : "text-textSecondary"
            }`}>
              {t(sent
                ? "auth.recovery.verify"
                : "auth.recovery.submit")}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
