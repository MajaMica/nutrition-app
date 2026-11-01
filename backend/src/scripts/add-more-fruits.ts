import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const moreFruits = [
  { name: "Kajsija", nameEn: "Apricot", category: "fruits", icon: "🍑" },
  { name: "Nektarina", nameEn: "Nectarine", category: "fruits", icon: "🍑" },
  { name: "Borovnica", nameEn: "Blueberry", category: "fruits", icon: "🫐" },
  { name: "Malina", nameEn: "Raspberry", category: "fruits", icon: "🫐" },
  { name: "Kupina", nameEn: "Blackberry", category: "fruits", icon: "🫐" },
  { name: "Ribizla", nameEn: "Currant", category: "fruits", icon: "🫐" },
  { name: "Ogrozd", nameEn: "Gooseberry", category: "fruits", icon: "🫐" },
  { name: "Mušmula", nameEn: "Medlar", category: "fruits", icon: "🫐" },
  { name: "Drenjina", nameEn: "Cornelian cherry", category: "fruits", icon: "🍒" },
  { name: "Šipak", nameEn: "Rosehip", category: "fruits", icon: "🌹" },
  { name: "Papaja", nameEn: "Papaya", category: "fruits", icon: "🥭" },
  { name: "Kokos", nameEn: "Coconut", category: "fruits", icon: "🥥" }
];

async function main() {
  console.log("Dodajem dodatno voće...");
  let added = 0;
  let skipped = 0;

  for (const item of moreFruits) {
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
