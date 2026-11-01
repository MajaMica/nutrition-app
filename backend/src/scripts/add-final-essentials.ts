import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const essentials = [
  // VOĆE I POVRĆE
  { name: "Banana", nameEn: "Banana", category: "fruits", icon: "🍌" },
  { name: "Jagoda", nameEn: "Strawberry", category: "fruits", icon: "🍓" },
  { name: "Šljiva", nameEn: "Plum", category: "fruits", icon: "🫐" },
  { name: "Kajsija", nameEn: "Apricot", category: "fruits", icon: "🍑" },
  { name: "Krompir", nameEn: "Potato", category: "veggies", icon: "🥔" },
  { name: "Batat", nameEn: "Sweet potato", category: "veggies", icon: "🍠" },
  { name: "Crni luk", nameEn: "Onion", category: "veggies", icon: "🧅" },
  { name: "Beli luk", nameEn: "Garlic", category: "veggies", icon: "🧄" },
  { name: "Šargarepa", nameEn: "Carrot", category: "veggies", icon: "🥕" },
  { name: "Brokoli", nameEn: "Broccoli", category: "veggies", icon: "🥦" },
  { name: "Spanać", nameEn: "Spinach", category: "veggies", icon: "🍃" },

  // ZAČINI I ULJA
  { name: "Ruzmarin sušeni", nameEn: "Dried rosemary", category: "oils", icon: "🌿" },
  { name: "Vegeta", nameEn: "Vegeta seasoning", category: "oils", icon: "🧂" },
  { name: "Biber crni", nameEn: "Black pepper", category: "oils", icon: "🌑" },
  { name: "Ulje suncokretovo", nameEn: "Sunflower oil", category: "oils", icon: "🌻" },
  { name: "Maslinovo ulje", nameEn: "Olive oil", category: "oils", icon: "🫒" },
  { name: "Bundevino ulje", nameEn: "Pumpkin seed oil", category: "oils", icon: "🎃" },
  { name: "Pesto sos", nameEn: "Pesto sauce", category: "oils", icon: "🌿" },

  // MESO, RIBA, JAJA
  { name: "Pileći file", nameEn: "Chicken breast", category: "meat", icon: "🍗" },
  { name: "Jaja", nameEn: "Eggs", category: "meat", icon: "🥚" },
  { name: "Tunjevina", nameEn: "Tuna", category: "fish", icon: "🐟" },
  { name: "Losos", nameEn: "Salmon", category: "fish", icon: "🐟" },

  // ŽITARICE I MAHUNARKE
  { name: "Pirinač beli", nameEn: "White rice", category: "grains", icon: "🍚" },
  { name: "Pirinač integralni", nameEn: "Brown rice", category: "grains", icon: "🍚" },
  { name: "Ovsene pahuljice", nameEn: "Oats", category: "grains", icon: "🌾" },
  { name: "Pšenično brašno", nameEn: "Wheat flour", category: "grains", icon: "🌾" },
  { name: "Ovseno brašno", nameEn: "Oat flour", category: "grains", icon: "🌾" },
  { name: "Testenina", nameEn: "Pasta", category: "grains", icon: "🍝" },
  { name: "Sočivo", nameEn: "Lentils", category: "legumes", icon: "🫘" },
  { name: "Pasulj", nameEn: "Beans", category: "legumes", icon: "🫘" },

  // MLEČNI PROIZVODI I OSTALO
  { name: "Grčki jogurt", nameEn: "Greek yogurt", category: "dairy", icon: "🥣" },
  { name: "Mleko", nameEn: "Milk", category: "dairy", icon: "🥛" },
  { name: "Sir", nameEn: "Cheese", category: "dairy", icon: "🧀" },
  { name: "Med", nameEn: "Honey", category: "sweets", icon: "🍯" },
  { name: "Šećer", nameEn: "Sugar", category: "sweets", icon: "🍬" },
  { name: "Badem", nameEn: "Almonds", category: "nuts", icon: "🥜" },
  { name: "Orasi", nameEn: "Walnuts", category: "nuts", icon: "🥜" },
  { name: "Pistaći", nameEn: "Pistachios", category: "nuts", icon: "🥜" },
  { name: "Lešnik", nameEn: "Hazelnut", category: "nuts", icon: "🥜" },
  { name: "Kikiriki", nameEn: "Peanuts", category: "nuts", icon: "🥜" },
  { name: "Kikiriki puter", nameEn: "Peanut butter", category: "nuts", icon: "🥜" },
  { name: "Sojino mleko", nameEn: "Soy milk", category: "drinks", icon: "🥛" }
];

async function main() {
  let added = 0;
  let updated = 0;

  for (const item of essentials) {
    const existing = await prisma.food.findFirst({
      where: { name: { equals: item.name, mode: 'insensitive' } }
    });

    if (existing) {
      await prisma.food.update({
        where: { id: existing.id },
        data: { nameEn: item.nameEn, category: item.category, icon: item.icon }
      });
      updated++;
      continue;
    }

    await prisma.food.create({
      data: {
        name: item.name,
        nameEn: item.nameEn,
        category: item.category,
        icon: item.icon,
        calories: 0, protein: 0, carbs: 0, fat: 0,
      }
    });
    console.log(`✅ Dodato: ${item.name}`);
    added++;
  }

  console.log(`\n--- ZAVRŠENO ---`);
  console.log(`Novih namirnica dodato: ${added}`);
  console.log(`Ažurirano (postojeće): ${updated}`);
}

main().finally(() => prisma.$disconnect());
