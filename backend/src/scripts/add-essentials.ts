import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const essentials = [
  // MLEČNI PROIZVODI
  { name: "Pavlaka", nameEn: "Sour cream", category: "dairy", icon: "🥛" },
  { name: "Slatka pavlaka", nameEn: "Heavy cream", category: "dairy", icon: "🥛" },
  { name: "Kačkavalj", nameEn: "Kashkaval cheese", category: "dairy", icon: "🧀" },
  { name: "Mocarela", nameEn: "Mozzarella", category: "dairy", icon: "🧀" },
  { name: "Margarin", nameEn: "Margarine", category: "dairy", icon: "🧈" },

  // MESO
  { name: "Jagnjetina", nameEn: "Lamb meat", category: "meat", icon: "🍖" },
  { name: "Teletina", nameEn: "Veal meat", category: "meat", icon: "🍖" },
  { name: "Slanina", nameEn: "Bacon", category: "meat", icon: "🥓" },
  { name: "Sremska kobasica", nameEn: "Sremska sausage", category: "meat", icon: "🌭" },
  { name: "Čajna kobasica", nameEn: "Tea sausage", category: "meat", icon: "🌭" },

  // ŽITARICE I UGLJENI HIDRATI
  { name: "Heljda", nameEn: "Buckwheat", category: "grains", icon: "🌾" },
  { name: "Kuskus", nameEn: "Couscous", category: "grains", icon: "🌾" },
  { name: "Bulgur", nameEn: "Bulgur", category: "grains", icon: "🌾" },
  { name: "Ražani hleb", nameEn: "Rye bread", category: "grains", icon: "🍞" },

  // FITNES I SUPLEMENTI
  { name: "Whey protein", nameEn: "Whey protein", category: "sweets", icon: "💪" },
  { name: "Kreatin", nameEn: "Creatine", category: "sweets", icon: "⚡" },
  { name: "Bademovo mleko", nameEn: "Almond milk", category: "drinks", icon: "🥛" },
  { name: "Ovseno mleko", nameEn: "Oat milk", category: "drinks", icon: "🥛" }
];

async function main() {
  console.log("Dodajem esencijalne namirnice...");
  let added = 0;
  let skipped = 0;

  for (const item of essentials) {
    const existing = await prisma.food.findFirst({
      where: { name: { equals: item.name, mode: 'insensitive' } }
    });

    if (existing) {
      skipped++;
      continue;
    }

    await prisma.food.create({
      data: {
        name: item.name,
        nameEn: item.nameEn,
        category: item.category,
        icon: item.icon,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      }
    });
    console.log(`✅ Dodato: ${item.name}`);
    added++;
  }

  console.log(`\n--- ZAVRŠENO ---`);
  console.log(`Novih namirnica dodato: ${added}`);
  console.log(`Preskočeno (već postoje): ${skipped}`);
}

main().finally(() => prisma.$disconnect());
