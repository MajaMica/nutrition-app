import { useState, useEffect, useCallback, useMemo } from "react";
import { apiGet } from "../lib/api";
import type { Food } from "../types/food";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "dj")
    .trim();
}

export function useFoods() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const data = await apiGet<Food[]>("/foods");
      setFoods(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = normalize(query);

    return foods.filter((food) => {
      const matchesCategory =
        selectedCategory === "all" ||
        food.category === selectedCategory;

      const matchesQuery =
        normalize(food.name).includes(term) ||
        normalize(food.nameEn || "").includes(term);

      return matchesCategory && matchesQuery;
    });
  }, [foods, query, selectedCategory]);

  return {
    foods: filtered,
    query,
    setQuery,
    selectedCategory,
    setSelectedCategory,
    loading,
    error,
    reload: load,
  };
}
