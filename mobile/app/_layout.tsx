import "../global.css";
import { colors } from "../theme/tokens";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { CaptureProtection } from "react-native-capture-protection";
import { OnboardingProvider } from "../contexts/OnboardingContext";
import { LanguageProvider } from "../contexts/LanguageContext";
import { ThemeProvider, useTheme, themeStyles } from "../contexts/ThemeContext";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { PushNotificationsProvider } from "../contexts/PushNotificationsContext";
import AuthLoadingScreen from "../components/auth/AuthLoadingScreen";

function RootLayoutNav() {
  const { theme } = useTheme();
  const {
    isReady,
    isAuthenticated,
    isRecovering,
    initializationError,
    passwordResetCompleted,
  } = useAuth();

  const canAccessApp =
    isReady && !initializationError && isAuthenticated && !isRecovering;

  const canAccessPublic =
    isReady && !initializationError && !isAuthenticated && !isRecovering;

  const canAccessRecovery =
    isReady && !initializationError && isRecovering;

  return (
    <View style={themeStyles[theme]} className="flex-1 bg-background">
      {!isReady ? (
        <AuthLoadingScreen />
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors[theme].background,
            },
          }}
        >
          <Stack.Protected guard={initializationError}>
            <Stack.Screen name="auth/session-error" />
          </Stack.Protected>

          <Stack.Protected guard={canAccessRecovery}>
            <Stack.Screen
              name="auth/reset-password"
              options={{ gestureEnabled: false }}
            />
          </Stack.Protected>

          <Stack.Protected guard={canAccessPublic}>
            <Stack.Protected guard={!passwordResetCompleted}>
              <Stack.Screen name="index" />
            </Stack.Protected>
            <Stack.Screen name="auth/login" />
            <Stack.Screen name="auth/forgot-password" />
            <Stack.Screen name="auth/register" />
            <Stack.Screen name="onboarding/language" />
            <Stack.Screen name="onboarding/goal" />
            <Stack.Screen name="onboarding/gender" />
            <Stack.Screen name="onboarding/birth-year" />
            <Stack.Screen name="onboarding/height" />
            <Stack.Screen name="onboarding/weight" />
            <Stack.Screen name="onboarding/target-weight" />
            <Stack.Screen name="onboarding/activity" />
            <Stack.Screen name="onboarding/diet-type" />
            <Stack.Screen name="onboarding/allergies" />
            <Stack.Screen name="onboarding/disliked-foods" />
            <Stack.Screen name="onboarding/result" />
          </Stack.Protected>

          <Stack.Protected guard={canAccessApp}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="account/about" />
            <Stack.Screen name="account/consultations/index" />
            <Stack.Screen name="account/consultations/new" />
            <Stack.Screen name="account/consultations/[id]" />
            <Stack.Screen name="account/language" />
            <Stack.Screen name="account/messages" />
            <Stack.Screen name="account/notifications" />
            <Stack.Screen name="account/personal" />
            <Stack.Screen name="account/security" />
            <Stack.Screen name="account/preferences" />
            <Stack.Screen name="account/subscription" />
            <Stack.Screen name="account/theme" />
            <Stack.Screen name="custom-recipe" />
            <Stack.Screen name="ebooks/index" />
            <Stack.Screen name="ebooks/[id]" />
            <Stack.Screen name="favorites" />
            <Stack.Screen name="food/[id]" />
            <Stack.Screen name="meal/[id]" />
            <Stack.Screen name="recipe/[id]" />
            <Stack.Screen name="paywall" />
            <Stack.Screen
              name="chat"
              options={{
                presentation: Platform.OS === "ios" ? "modal" : "card",
              }}
            />
          </Stack.Protected>
        </Stack>
      )}
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === "web") return;

    CaptureProtection.prevent({
      screenshot: true,
      record: true,
      appSwitcher: true,
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <PushNotificationsProvider>
                <OnboardingProvider>
                  <RootLayoutNav />
                </OnboardingProvider>
              </PushNotificationsProvider>
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
