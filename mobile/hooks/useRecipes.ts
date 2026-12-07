import { useCallback, useEffect, useMemo, useState } from "react";
import { apiGet } from "../lib/api";
import type { Recipe } from "../types/recipe";
import type { RecipeCategory } from "../constants/recipeCategories";
import {
  matchesRecipeCategory,
  matchesRecipeSearch,
} from "../lib/recipeFilters";

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("all");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadRecipes() {
      setLoading(true);
      setError(false);

      try {
        const data = await apiGet<Recipe[]>("/recipes");

        if (active) {
          setRecipes(data);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadRecipes();

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const filteredRecipes = useMemo(
    () =>
      recipes.filter(
        (recipe) =>
          matchesRecipeCategory(recipe, category) &&
          matchesRecipeSearch(recipe, search)
      ),
    [recipes, category, search]
  );

  return {
    recipes,
    filteredRecipes,
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    retry,
  };
}
