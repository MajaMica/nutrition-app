import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

const STORAGE_KEY = "auth_password_recovery";

export async function hasPendingRecovery() {
  return (await AsyncStorage.getItem(STORAGE_KEY)) === "pending";
}

export async function clearPendingRecovery() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export async function verifyRecoveryCode(
  email: string,
  token: string
) {
  const { data: current, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (current.session) {
    throw new Error("RECOVERY_REQUIRES_SIGN_OUT");
  }

  await AsyncStorage.setItem(STORAGE_KEY, "pending");

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: "recovery",
    });

    if (error) throw error;

    if (!data.session) {
      throw new Error("RECOVERY_SESSION_MISSING");
    }

    return data.session;
  } catch (error) {
    const { data, error: checkError } =
      await supabase.auth.getSession();

    if (!checkError && !data.session) {
      await clearPendingRecovery();
    }

    throw error;
  }
}
