import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const manualMacros = [
  { name: "Mleko 2.8%", cal: 54, pro: 3.3, carb: 4.7, fat: 2.8, fib: 0, sug: 4.7, salt: 0.1, sat: 1.8 },
  { name: "Mleko 3.2%", cal: 60, pro: 3.2, carb: 4.6, fat: 3.2, fib: 0, sug: 4.6, salt: 0.1, sat: 2.1 },
  { name: "Bezmasno mleko", cal: 34, pro: 3.4, carb: 5.0, fat: 0.1, fib: 0, sug: 5.0, salt: 0.1, sat: 0.1 },
  { name: "Proteinska tortilja", cal: 250, pro: 20, carb: 30, fat: 5, fib: 10, sug: 2, salt: 0.8, sat: 1 },
  { name: "Beli šećer", cal: 387, pro: 0, carb: 100, fat: 0, fib: 0, sug: 100, salt: 0, sat: 0 },
  { name: "Žuti šećer", cal: 380, pro: 0, carb: 98, fat: 0, fib: 0, sug: 97, salt: 0, sat: 0 },
  { name: "Kokosov šećer", cal: 375, pro: 1, carb: 90, fat: 0.5, fib: 0, sug: 70, salt: 0.1, sat: 0.4 },
  { name: "Eritritol", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Stevija", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 }
];

async function main() {
  console.log("Popunjavam precizne vrednosti za specifične namirnice...");
  let updated = 0;

  for (const item of manualMacros) {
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

  console.log(`✅ Uspešno ažurirano ${updated} namirnica!`);
}

main().finally(() => prisma.$disconnect());
