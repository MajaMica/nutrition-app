import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  console.log("Izvlačim namirnice iz baze...");
  const foods = await prisma.food.findMany({
    orderBy: { category: 'asc' }
  });

  let csvContent = "Naziv (SR),Naziv (EN),Kategorija,Kalorije,Proteini,Ugljeni hidrati,Masti,Vlakna,Seceri,So,Zasicene masti\n";

  for (const f of foods) {
    const row = [
      `"${f.name}"`,
      `"${f.nameEn || ''}"`,
      f.category,
      f.calories,
      f.protein,
      f.carbs,
      f.fat,
      f.fiber || 0,
      f.sugar || 0,
      f.salt || 0,
      f.saturatedFat || 0
    ].join(",");
    csvContent += row + "\n";
  }

  fs.writeFileSync('foods_database.csv', csvContent, 'utf8');
  console.log(`✅ Uspešno izvezeno ${foods.length} namirnica u fajl: foods_database.csv`);
}

main().finally(() => prisma.$disconnect());
