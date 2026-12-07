import type { Recipe } from "../types/recipe";
import type { RecipeCategory } from "../constants/recipeCategories";

export function normalizeRecipeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "dj");
}

const mealAliases: Record<string, RecipeCategory> = {
  dorucak: "dorucak",
  breakfast: "dorucak",
  uzina: "uzina",
  snack: "uzina",
  rucak: "rucak",
  lunch: "rucak",
  vecera: "vecera",
  dinner: "vecera",
};

export function matchesRecipeCategory(
  recipe: Recipe,
  category: RecipeCategory
): boolean {
  if (category === "all") return true;

  const types = recipe.mealTypes?.length
    ? recipe.mealTypes
    : [recipe.mealType];

  return types.some(
    (type) => mealAliases[normalizeRecipeText(type)] === category
  );
}

export function matchesRecipeSearch(
  recipe: Recipe,
  search: string
): boolean {
  const query = normalizeRecipeText(search);

  if (!query) return true;

  return [recipe.title, recipe.titleEn].some(
    (title) => title && normalizeRecipeText(title).includes(query)
  );
}
