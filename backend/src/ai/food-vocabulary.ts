import { normalizeText } from './normalize';

const foodVocabulary = {
  chicken: [
    'piletina', 'piletinu', 'piletine', 'chicken',
  ],
  chocolate: [
    'cokolada', 'cokoladu', 'cokolade', 'chocolate',
  ],
  flour: [
    'brasno', 'brasna', 'flour',
  ],
  broccoli: [
    'brokoli', 'brokolija', 'broccoli',
  ],
  eggs: [
    'jaja', 'jaje', 'eggs', 'egg',
  ],
  zucchini: [
    'tikvice', 'tikvica', 'tikvicu', 'zucchini', 'courgettes',
  ],
  rice: [
    'pirinac', 'pirinca', 'rice',
  ],
  fish: [
    'riba', 'ribu', 'ribe', 'fish',
  ],
  cheese: [
    'sir', 'sira', 'cheese',
  ],
  milk: [
    'mleko', 'mleka', 'milk',
  ],
  yogurt: [
    'jogurt', 'jogurta', 'yogurt', 'yoghurt',
  ],
  oats: [
    'ovsene pahuljice', 'ovas', 'oats', 'oatmeal',
  ],
  banana: [
    'banana', 'bananu', 'banane', 'bananas',
  ],
  mushrooms: [
    'pecurke', 'pecurka', 'pecuraka', 'mushrooms',
  ],
  onion: [
    'luk', 'luka', 'onion', 'onions',
  ],
  garlic: [
    'beli luk', 'belog luka', 'garlic',
  ],
} as const;

export type FoodId = keyof typeof foodVocabulary;

const aliases = new Map<string, FoodId>();

for (const id of Object.keys(foodVocabulary) as FoodId[]) {
  for (const alias of foodVocabulary[id]) {
    aliases.set(normalizeText(alias), id);
  }
}

export function resolveFoodId(
  value: string,
): FoodId | undefined {
  return aliases.get(normalizeText(value).trim());
}
