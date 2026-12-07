export const recipeCategories = [
  { id: "all", labelKey: "recipes.all" },
  { id: "dorucak", labelKey: "plan.breakfast" },
  { id: "uzina", labelKey: "plan.snack" },
  { id: "rucak", labelKey: "plan.lunch" },
  { id: "vecera", labelKey: "plan.dinner" },
] as const;

export type RecipeCategory =
  (typeof recipeCategories)[number]["id"];
