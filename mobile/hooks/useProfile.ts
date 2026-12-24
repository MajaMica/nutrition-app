import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { apiGetAuth } from "../lib/api";
import { UserProfile } from "../lib/calories";

export type ProfileResponse = UserProfile & {
  effectiveTier: unknown;
  features: unknown;
};

export function useProfile() {
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await apiGetAuth<ProfileResponse>("/profile");
      setProfile(data);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return { profile, loading, reload: load };
}
