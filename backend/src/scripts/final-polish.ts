import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const missingMacros = [
  { name: "Aleva paprika", cal: 282, pro: 14, carb: 54, fat: 13, fib: 34, sug: 10, salt: 0.1, sat: 2 },
  { name: "Bademovo mleko", cal: 17, pro: 0.6, carb: 0.6, fat: 1.1, fib: 0.3, sug: 0, salt: 0.1, sat: 0.1 },
  { name: "Batat", cal: 86, pro: 1.6, carb: 20, fat: 0.1, fib: 3, sug: 4.2, salt: 0.1, sat: 0 },
  { name: "Biber beli", cal: 296, pro: 10, carb: 68, fat: 2, fib: 26, sug: 0.6, salt: 0.1, sat: 0.6 },
  { name: "Biber crni", cal: 251, pro: 10, carb: 64, fat: 3.3, fib: 25, sug: 0.6, salt: 0.1, sat: 1.4 },
  { name: "Bosiljak", cal: 23, pro: 3.1, carb: 2.6, fat: 0.6, fib: 1.6, sug: 0.3, salt: 0, sat: 0 },
  { name: "Bulgur", cal: 342, pro: 12, carb: 76, fat: 1.3, fib: 12, sug: 0.4, salt: 0, sat: 0.2 },
  { name: "Bundevino ulje", cal: 884, pro: 0, carb: 0, fat: 100, fib: 0, sug: 0, salt: 0, sat: 20 },
  { name: "Burek", cal: 300, pro: 8, carb: 30, fat: 16, fib: 1, sug: 1, salt: 1.5, sat: 7 },
  { name: "Čajna kobasica", cal: 300, pro: 15, carb: 2, fat: 26, fib: 0, sug: 1, salt: 2, sat: 10 },
  { name: "Cimet", cal: 247, pro: 4, carb: 81, fat: 1.2, fib: 53, sug: 2, salt: 0, sat: 0.3 },
  { name: "Drenjina", cal: 45, pro: 0.7, carb: 10, fat: 0.1, fib: 2, sug: 5, salt: 0, sat: 0 },
  { name: "Đuveč", cal: 130, pro: 4, carb: 20, fat: 4, fib: 2, sug: 3, salt: 1, sat: 1 },
  { name: "Heljda", cal: 343, pro: 13, carb: 72, fat: 3.4, fib: 10, sug: 0, salt: 0, sat: 0.7 },
  { name: "Jaja", cal: 143, pro: 13, carb: 1, fat: 10, fib: 0, sug: 0, salt: 0.3, sat: 3 },
  { name: "Kačkavalj", cal: 350, pro: 25, carb: 1, fat: 27, fib: 0, sug: 1, salt: 1.5, sat: 18 },
  { name: "Kakao", cal: 228, pro: 19.6, carb: 57.9, fat: 13.7, fib: 33, sug: 1.7, salt: 0, sat: 8 },
  { name: "Karađorđeva šnicla", cal: 280, pro: 15, carb: 15, fat: 18, fib: 1, sug: 1, salt: 1.2, sat: 6 },
  { name: "Kečap", cal: 101, pro: 1, carb: 25, fat: 0.1, fib: 0.3, sug: 22, salt: 2.5, sat: 0 },
  { name: "Kokos", cal: 354, pro: 3.3, carb: 15, fat: 33, fib: 9, sug: 6, salt: 0, sat: 29 },
  { name: "Kreatin", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Kuskus", cal: 376, pro: 13, carb: 77, fat: 0.6, fib: 5, sug: 0, salt: 0, sat: 0.1 },
  { name: "Kvasac", cal: 105, pro: 14, carb: 12, fat: 1.5, fib: 8, sug: 0, salt: 0.1, sat: 0.2 },
  { name: "Lajm", cal: 30, pro: 0.7, carb: 11, fat: 0.2, fib: 2.8, sug: 1.7, salt: 0, sat: 0 },
  { name: "Lovorov list", cal: 313, pro: 7.6, carb: 75, fat: 8.4, fib: 26, sug: 0, salt: 0, sat: 2.2 },
  { name: "Mleko", cal: 54, pro: 3.3, carb: 4.7, fat: 2.8, fib: 0, sug: 4.7, salt: 0.1, sat: 1.8 },
  { name: "Mušmula", cal: 63, pro: 0.5, carb: 15, fat: 0.2, fib: 5, sug: 10, salt: 0, sat: 0 },
  { name: "Ogrozd", cal: 44, pro: 0.9, carb: 10, fat: 0.6, fib: 4.3, sug: 0, salt: 0, sat: 0 },
  { name: "Origano", cal: 265, pro: 9, carb: 69, fat: 4.3, fib: 42, sug: 4, salt: 0, sat: 1.5 },
  { name: "Ovseno mleko", cal: 45, pro: 1, carb: 7, fat: 1.5, fib: 0.8, sug: 4, salt: 0.1, sat: 0.2 },
  { name: "Papaja", cal: 43, pro: 0.5, carb: 11, fat: 0.3, fib: 1.7, sug: 7.8, salt: 0, sat: 0 },
  { name: "Pasulj", cal: 333, pro: 24, carb: 60, fat: 1.2, fib: 24, sug: 2, salt: 0, sat: 0.3 },
  { name: "Pavlaka", cal: 198, pro: 2.4, carb: 4.6, fat: 19, fib: 0, sug: 3.4, salt: 0.1, sat: 10 },
  { name: "Pesto sos", cal: 440, pro: 5, carb: 6, fat: 45, fib: 1, sug: 2, salt: 2, sat: 8 },
  { name: "Pileći file", cal: 165, pro: 31, carb: 0, fat: 3.6, fib: 0, sug: 0, salt: 0.2, sat: 1 },
  { name: "Pirinač beli", cal: 360, pro: 7, carb: 79, fat: 1, fib: 1, sug: 0, salt: 0, sat: 0.2 },
  { name: "Pita sa sirom", cal: 280, pro: 10, carb: 30, fat: 13, fib: 1, sug: 1, salt: 1, sat: 6 },
  { name: "Podvarak", cal: 100, pro: 3, carb: 15, fat: 4, fib: 3, sug: 3, salt: 1.5, sat: 1 },
  { name: "Pohovana piletina", cal: 250, pro: 20, carb: 10, fat: 15, fib: 1, sug: 0, salt: 1, sat: 3 },
  { name: "Prah za pecivo", cal: 53, pro: 0, carb: 27, fat: 0, fib: 0.2, sug: 0, salt: 10, sat: 0 },
  { name: "Pšenično brašno", cal: 364, pro: 10, carb: 76, fat: 1, fib: 2.7, sug: 0.3, salt: 0, sat: 0.2 },
  { name: "Punjena paprika", cal: 120, pro: 7, carb: 8, fat: 6, fib: 1.5, sug: 3, salt: 1.2, sat: 2 },
  { name: "Ribizla", cal: 56, pro: 1.4, carb: 13, fat: 0.2, fib: 4.3, sug: 7, salt: 0, sat: 0 },
  { name: "Rinflajš", cal: 250, pro: 20, carb: 5, fat: 16, fib: 0.5, sug: 1, salt: 1.5, sat: 6 },
  { name: "Ruzmarin sušeni", cal: 331, pro: 4.9, carb: 64, fat: 15, fib: 42, sug: 0, salt: 0.1, sat: 7 },
  { name: "Šećer", cal: 387, pro: 0, carb: 100, fat: 0, fib: 0, sug: 100, salt: 0, sat: 0 },
  { name: "Senf", cal: 66, pro: 4, carb: 5, fat: 4, fib: 3, sug: 1, salt: 3, sat: 0.2 },
  { name: "Šipak", cal: 162, pro: 1.6, carb: 38, fat: 0.3, fib: 24, sug: 2, salt: 0, sat: 0 },
  { name: "Sir", cal: 350, pro: 25, carb: 1, fat: 27, fib: 0, sug: 1, salt: 1.5, sat: 18 },
  { name: "Slanina", cal: 541, pro: 37, carb: 1.4, fat: 42, fib: 0, sug: 0, salt: 3.5, sat: 14 },
  { name: "Slatka pavlaka", cal: 340, pro: 2.8, carb: 2.8, fat: 36, fib: 0, sug: 2.8, salt: 0.1, sat: 22 },
  { name: "Soda bikarbona", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 27, sat: 0 },
  { name: "Sojino mleko", cal: 33, pro: 2.8, carb: 3, fat: 1.6, fib: 0.5, sug: 1, salt: 0.1, sat: 0.2 },
  { name: "Sremska kobasica", cal: 400, pro: 20, carb: 1, fat: 35, fib: 0, sug: 0.9, salt: 2.1, sat: 12 },
  { name: "Testenina", cal: 371, pro: 13, carb: 75, fat: 1.5, fib: 3, sug: 3, salt: 0, sat: 0.3 },
  { name: "Vanilin šećer", cal: 400, pro: 0, carb: 100, fat: 0, fib: 0, sug: 100, salt: 0, sat: 0 },
  { name: "Vegeta", cal: 200, pro: 5, carb: 20, fat: 2, fib: 2, sug: 10, salt: 50, sat: 1 },
  { name: "Voda", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Whey protein", cal: 400, pro: 80, carb: 5, fat: 5, fib: 1, sug: 2, salt: 0.4, sat: 2 }
];

async function main() {
  console.log("1. Čistim duplikate...");
  const allFoods = await prisma.food.findMany({ orderBy: { createdAt: 'asc' } });
  const seen = new Set();
  const duplicatesToDelete = [];

  for (const food of allFoods) {
    const name = food.name.trim().toLowerCase();
    if (seen.has(name)) {
      duplicatesToDelete.push(food.id);
    } else {
      seen.add(name);
    }
  }

  if (duplicatesToDelete.length > 0) {
    await prisma.food.deleteMany({ where: { id: { in: duplicatesToDelete } } });
    console.log(`✅ Obrisano ${duplicatesToDelete.length} duplikata.`);
  } else {
    console.log("✅ Nema duplikata.");
  }

  console.log("\n2. Popunjavam ručne vrednosti za 59 namirnica...");
  let updated = 0;
  for (const item of missingMacros) {
    const existing = await prisma.food.findFirst({
      where: { name: { equals: item.name, mode: 'insensitive' } }
    });
    
    if (existing) {
      await prisma.food.update({
        where: { id: existing.id },
        data: {
          calories: item.cal, protein: item.pro, carbs: item.carb, fat: item.fat,
          fiber: item.fib, sugar: item.sug, salt: item.salt, saturatedFat: item.sat
        }
      });
      updated++;
    }
  }
  console.log(`✅ Uspešno popunjeno ${updated} namirnica ručnim vrednostima.`);
}

main().finally(() => prisma.$disconnect());
