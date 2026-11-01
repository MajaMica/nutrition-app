import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("🧹 Čistim bazu i dodajem precizne namirnice...");

  const toDelete = ["Mleko", "Jasmin pirinač", "Šećer"];
  for (const name of toDelete) {
    await prisma.food.deleteMany({
      where: { name: { equals: name, mode: 'insensitive' } }
    });
    console.log(`🗑️ Obrisano: ${name}`);
  }

  const newFoods = [
    { name: "Mleko 2.8%", nameEn: "Milk 2.8%", category: "dairy", icon: "🥛" },
    { name: "Mleko 3.2%", nameEn: "Milk 3.2%", category: "dairy", icon: "🥛" },
    { name: "Bezmasno mleko", nameEn: "Skim milk", category: "dairy", icon: "🥛" },
    
    { name: "Jasmin pirinač", nameEn: "Jasmine rice", category: "grains", icon: "🍚" },
    { name: "Proteinska tortilja", nameEn: "Protein tortilla", category: "grains", icon: "🌯" },
    
    { name: "Beli šećer", nameEn: "White sugar", category: "sweets", icon: "🍬" },
    { name: "Žuti šećer", nameEn: "Brown sugar", category: "sweets", icon: "🟤" },
    { name: "Kokosov šećer", nameEn: "Coconut sugar", category: "sweets", icon: "🥥" },
    { name: "Eritritol", nameEn: "Erythritol", category: "sweets", icon: "🧊" },
    { name: "Stevija", nameEn: "Stevia", category: "sweets", icon: "🌿" }
  ];

  for (const item of newFoods) {
    const existing = await prisma.food.findFirst({
      where: { name: { equals: item.name, mode: 'insensitive' } }
    });

    if (!existing) {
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
    }
  }

  console.log("\n--- ZAVRŠENO ---");
}

main().finally(() => prisma.$disconnect());
