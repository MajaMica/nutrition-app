import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Tražim sve namirnice sa 0 kalorija...\n");

  const foods = await prisma.food.findMany({
    where: { calories: 0 },
    orderBy: [{ category: 'asc' }, { name: 'asc' }]
  });

  if (foods.length === 0) {
    console.log("✅ Nema namirnica sa 0 kalorija!");
    return;
  }

  const grouped: Record<string, string[]> = {};

  for (const f of foods) {
    if (!grouped[f.category]) grouped[f.category] = [];
    grouped[f.category].push(`${f.name} (${f.nameEn || 'Nema EN'})`);
  }

  for (const [category, items] of Object.entries(grouped)) {
    console.log(`--- ${category.toUpperCase()} (${items.length}) ---`);
    items.forEach(i => console.log(`- ${i}`));
    console.log("");
  }
  
  console.log(`\nUkupno namirnica sa 0 kalorija: ${foods.length}`);
}

main().finally(() => prisma.$disconnect());
