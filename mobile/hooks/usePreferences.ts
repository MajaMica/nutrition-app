import { useState, useEffect, useRef } from "react";
import { apiGetAuth, apiPut } from "../lib/api";

type Preferences = {
  dietType: string | null;
  allergies: string[];
  dislikedFoods: string[];
};

export function usePreferences() {
  const [dietType, setDietType] = useState<string | null>(null);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<"success" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const savingRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError(false);

      try {
        const data = await apiGetAuth<Preferences>("/profile");

        if (!active) return;

        setDietType(data.dietType);
        setAllergies(data.allergies ?? []);
        setDislikedFoods(data.dislikedFoods ?? []);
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

  function selectDiet(value: string) {
    if (savingRef.current) return;
    setDietType(value);
    setMessage(null);
  }

  function toggleAllergy(id: string) {
    if (savingRef.current) return;

    setAllergies((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );

    setMessage(null);
  }

  function toggleDisliked(id: string) {
    if (savingRef.current) return;

    setDislikedFoods((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );

    setMessage(null);
  }

  async function save() {
    if (loading || loadError || savingRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setMessage(null);

    try {
      await apiPut("/profile", {
        dietType,
        allergies,
        dislikedFoods,
      });

      setMessage("success");
    } catch {
      setMessage("error");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return {
    dietType,
    allergies,
    dislikedFoods,
    loading,
    loadError,
    saving,
    message,
    selectDiet,
    toggleAllergy,
    toggleDisliked,
    save,
    reload: () => setAttempt((value) => value + 1),
  };
}
