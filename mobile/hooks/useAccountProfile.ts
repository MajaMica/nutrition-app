import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { apiGetAuth } from "../lib/api";
import { supabase } from "../lib/supabase";

export type AccountProfile = {
  name: string | null;
  email: string;
};

export function useAccountProfile() {
  const [user, setUser] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        setLoading(true);
        setError(false);

        try {
          let profile: AccountProfile;

          try {
            profile = await apiGetAuth<AccountProfile>("/profile");
          } catch {
            const { data, error } = await supabase.auth.getUser();

            if (error || !data.user) {
              throw new Error("PROFILE_UNAVAILABLE");
            }

            const name = data.user.user_metadata?.name;

            profile = {
              name: typeof name === "string" ? name : null,
              email: data.user.email ?? "",
            };
          }

          if (active) {
            setUser(profile);
          }
        } catch {
          if (active) {
            setUser(null);
            setError(true);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void load();

      return () => {
        active = false;
      };
    }, [])
  );

  return { user, loading, error };
}
