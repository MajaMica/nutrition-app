import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import csv from 'csv-parser';

const prisma = new PrismaClient();

async function main() {
  const results: any[] = [];
  console.log("⏳ Učitavam CSV fajl...");

  fs.createReadStream('verified_foods.csv')
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      console.log(`✅ Pronađeno ${results.length} namirnica u CSV-u. Počinjem ažuriranje baze...`);
      
      let updated = 0;
      let created = 0;

      for (const row of results) {
        const name = row['Naziv (SR)'];
        if (!name) continue;

        const nameEn = row['Naziv (EN)'] || null;
        const category = row['Kategorija'] || 'traditional';
        
        const calories = parseFloat(row['Kalorije']) || 0;
        const protein = parseFloat(row['Proteini']) || 0;
        const carbs = parseFloat(row['Ugljeni hidrati']) || 0;
        const fat = parseFloat(row['Masti']) || 0;
        const fiber = parseFloat(row['Vlakna']) || 0;
        const sugar = parseFloat(row['Seceri']) || 0;
        const salt = parseFloat(row['So']) || 0;
        const saturatedFat = parseFloat(row['Zasicene masti']) || 0;

        const existing = await prisma.food.findFirst({
          where: { name: { equals: name, mode: 'insensitive' } }
        });

        if (existing) {
          await prisma.food.update({
            where: { id: existing.id },
            data: { nameEn, category, calories, protein, carbs, fat, fiber, sugar, salt, saturatedFat }
          });
          updated++;
        } else {
          await prisma.food.create({
            data: { name, nameEn, category, calories, protein, carbs, fat, fiber, sugar, salt, saturatedFat, icon: "🍽️" }
          });
          created++;
          console.log(`✨ Nova namirnica dodata: ${name}`);
        }
      }

      console.log(`\n--- ZAVRŠENO ---`);
      console.log(`🔄 Ažurirano postojećih: ${updated}`);
      console.log(`➕ Kreirano novih: ${created}`);
    });
}

main().finally(() => prisma.$disconnect());
