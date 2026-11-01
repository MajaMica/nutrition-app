import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const foods = await prisma.food.findMany({ orderBy: { name: 'asc' } });
  
  console.log(`\n📊 UKUPNO NAMIRNICA U BAZI: ${foods.length}\n`);

  // 1. Provera duplikata
  const nameCounts: Record<string, number> = {};
  const duplicates: string[] = [];

  for (const food of foods) {
    const normalizedName = food.name.trim().toLowerCase();
    nameCounts[normalizedName] = (nameCounts[normalizedName] || 0) + 1;
    
    if (nameCounts[normalizedName] > 1 && !duplicates.includes(food.name)) {
      duplicates.push(food.name);
    }
  }

  if (duplicates.length > 0) {
    console.log(`⚠️ PRONAĐENI DUPLIKATI (${duplicates.length}):`);
    duplicates.forEach(d => console.log(`- ${d}`));
  } else {
    console.log(`✅ Nema duplikata!`);
  }

  // 2. Namirnice koje imaju 0 kalorija (možda fale podaci)
  const zeroCalories = foods.filter(f => f.calories === 0);
  console.log(`\n⚠️ NAMIRNICE SA 0 KALORIJA (${zeroCalories.length}):`);
  zeroCalories.forEach(f => console.log(`- ${f.name}`));

  // 3. Opciono: Ispis svih namirnica po kategorijama
  // console.log(`\n📋 SVE NAMIRNICE:`);
  // foods.forEach(f => console.log(`${f.category} | ${f.name} (${f.nameEn || 'Nema EN'})`));
}

main().finally(() => prisma.$disconnect());
