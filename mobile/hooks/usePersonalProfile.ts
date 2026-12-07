import { useState, useEffect, useRef } from "react";
import { apiGetAuth, apiPut } from "../lib/api";
import {
  validatePersonalProfile,
  type PersonalProfileForm,
  type ProfileErrors,
} from "../lib/profileValidation";

type Profile = {
  name: string | null;
  birthYear: number | null;
  gender: string | null;
  height: number | null;
  weight: number | null;
  targetWeight: number | null;
  activityLevel: string | null;
  goal: string | null;
};

const EMPTY_FORM: PersonalProfileForm = {
  name: "",
  birthYear: "",
  gender: null,
  height: "",
  weight: "",
  targetWeight: "",
  activityLevel: null,
  goal: null,
};

export function usePersonalProfile() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [message, setMessage] = useState<"success" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const savingRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError(false);

      try {
        const data = await apiGetAuth<Profile>("/profile");

        if (!active) return;

        setForm({
          name: data.name ?? "",
          birthYear: data.birthYear?.toString() ?? "",
          gender: data.gender,
          height: data.height?.toString() ?? "",
          weight: data.weight?.toString() ?? "",
          targetWeight: data.targetWeight?.toString() ?? "",
          activityLevel: data.activityLevel,
          goal: data.goal,
        });
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [attempt]);

  function updateField<K extends keyof PersonalProfileForm>(
    key: K,
    value: PersonalProfileForm[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setMessage(null);
  }

  async function save() {
    if (loading || loadError || savingRef.current) return;

    const result = validatePersonalProfile(form);

    setErrors(result.errors);
    setMessage(null);

    if (!result.valid) return;

    savingRef.current = true;
    setSaving(true);

    try {
      await apiPut("/profile", result.payload);
      setMessage("success");
    } catch {
      setMessage("error");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return {
    form,
    loading,
    loadError,
    saving,
    errors,
    message,
    updateField,
    save,
    reload: () => setAttempt((value) => value + 1),
  };
}
