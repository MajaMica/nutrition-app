import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  isAuthApiError,
  isAuthRetryableFetchError,
} from "@supabase/supabase-js";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTranslation } from "../../hooks/useTranslation";
import { signIn } from "../../lib/auth";
import { useAuth } from "../../contexts/AuthContext";

type LoginError =
  | "invalidCredentials"
  | "networkError"
  | "rateLimitError"
  | "error";

export default function LoginScreen() {
  const { t } = useTranslation();
  const {
    passwordResetCompleted,
    setPasswordResetCompleted,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  const pending = useRef(false);

  const isValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    password.length > 0;

  const invalidCredentials = error === "invalidCredentials";

  async function handleLogin() {
    if (!isValid || pending.current) return;

    pending.current = true;
    setLoading(true);
    setError(null);
    Keyboard.dismiss();

    try {
      await signIn(email.trim(), password);
      setPasswordResetCompleted(false);
    } catch (error) {
      if (
        isAuthApiError(error) &&
        error.code === "invalid_credentials"
      ) {
        setError("invalidCredentials");
      } else if (
        isAuthApiError(error) &&
        error.status === 429
      ) {
        setError("rateLimitError");
      } else if (isAuthRetryableFetchError(error)) {
        setError("networkError");
      } else {
        setError("error");
      }
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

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
            onPress={() => router.back()}
            disabled={loading}
            className="mb-8"
          >
            <Text className="text-textSecondary text-sm">
              ← {t("common.back")}
            </Text>
          </Pressable>

          <Text className="text-text text-3xl font-bold mb-3">
            {t("auth.login.title")}
          </Text>

          <Text className="text-textSecondary text-base mb-8">
            {t("auth.login.subtitle")}
          </Text>

          {passwordResetCompleted && (
            <View
              accessibilityRole="alert"
              className="bg-surface border border-primary rounded-2xl p-4 mb-6 gap-2"
            >
              <View className="flex-row items-center gap-2">
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color="#B3FF47"
                />

                <Text className="flex-1 text-primary font-semibold">
                  {t("auth.login.resetSuccess")}
                </Text>
              </View>

              <Text className="text-textSecondary text-sm">
                {t("auth.login.resetSuccessDescription")}
              </Text>
            </View>
          )}

          <View className="gap-3">
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <Text className="text-textSecondary text-xs mb-1">
                {t("auth.login.email")}
              </Text>

              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError(null);
                  setPasswordResetCompleted(false);
                }}
                placeholder={t("auth.login.emailPlaceholder")}
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                accessibilityLabel={t("auth.login.email")}
                className="text-text text-base"
              />
            </View>

            <View
              className="bg-surface rounded-2xl p-4 border border-border"
              style={invalidCredentials
                ? { borderColor: "#EF4444" }
                : undefined}
            >
              <Text className="text-textSecondary text-xs mb-1">
                {t("auth.login.password")}
              </Text>

              <View className="flex-row items-center">
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setError(null);
                    setPasswordResetCompleted(false);
                  }}
                  placeholder={t("auth.login.passwordPlaceholder")}
                  placeholderTextColor="#666"
                  secureTextEntry={!passwordVisible}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  accessibilityLabel={t("auth.login.password")}
                  className="flex-1 text-text text-base"
                  style={{ minWidth: 0 }}
                  onSubmitEditing={handleLogin}
                />

                <Pressable
                  onPress={() =>
                    setPasswordVisible((visible) => !visible)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={t(passwordVisible
                    ? "auth.login.hidePassword"
                    : "auth.login.showPassword")}
                  className="w-11 h-11 items-center justify-center"
                >
                  <Ionicons
                    name={passwordVisible
                      ? "eye-off-outline"
                      : "eye-outline"}
                    size={20}
                    color="#999999"
                  />
                </Pressable>
              </View>
            </View>

            {error && (
              <View className="flex-row items-start gap-2">
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#EF4444"
                />

                <Text
                  accessibilityRole="alert"
                  className="flex-1 text-red-500 text-sm"
                >
                  {t(`auth.login.${error}`)}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View className="gap-4 mt-8">
          <Pressable
            onPress={() => router.push("/auth/forgot-password")}
            disabled={loading}
            className="py-2 items-center"
          >
            <Text className="text-primary text-sm font-medium">
              {t("auth.login.forgotPassword")}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleLogin}
            disabled={!isValid || loading}
            className={`py-4 rounded-2xl items-center ${
              isValid && !loading ? "bg-primary" : "bg-surface"
            }`}
          >
            {loading ? (
              <ActivityIndicator color="#B3FF47" />
            ) : (
              <Text className={`text-base font-bold ${
                isValid ? "text-black" : "text-textSecondary"
              }`}>
                {t("auth.login.submit")}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.push("/auth/register")}
            disabled={loading}
            className="py-2 items-center"
          >
            <Text className="text-textSecondary text-sm">
              {t("auth.login.noAccount")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
