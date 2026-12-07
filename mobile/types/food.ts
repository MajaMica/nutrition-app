export type Food = {
  id: string;
  name: string;
  nameEn: string | null;
  category: string;
  icon: string | null;
  calories: number;
};

export type FoodDetail = Food & {
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  salt: number | null;
  saturatedFat: number | null;
};
