import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const manualMacros = [
  { name: "Štavelj", cal: 22, pro: 2, carb: 3, fat: 0.6, fib: 2.9, sug: 0, salt: 0, sat: 0 },
  { name: "Njoke", cal: 150, pro: 4, carb: 32, fat: 1, fib: 2, sug: 1, salt: 1.2, sat: 0.2 },
  { name: "Seitan", cal: 140, pro: 25, carb: 6, fat: 2, fib: 1, sug: 0, salt: 1, sat: 0.5 },
  { name: "Kompot", cal: 60, pro: 0.2, carb: 15, fat: 0, fib: 1, sug: 14, salt: 0, sat: 0 },
  { name: "Boza", cal: 80, pro: 0.5, carb: 18, fat: 0.1, fib: 0, sug: 15, salt: 0, sat: 0 },
  { name: "Pekmez", cal: 290, pro: 0.5, carb: 72, fat: 0, fib: 1, sug: 65, salt: 0, sat: 0 },
  { name: "Halva", cal: 500, pro: 12, carb: 45, fat: 30, fib: 5, sug: 30, salt: 0.1, sat: 6 },
  { name: "Rahat lokum", cal: 350, pro: 0.5, carb: 85, fat: 0.2, fib: 0.5, sug: 70, salt: 0, sat: 0 },
  { name: "Tulumbe", cal: 350, pro: 5, carb: 45, fat: 15, fib: 1, sug: 30, salt: 0.3, sat: 5 },
  { name: "Šampita", cal: 280, pro: 3, carb: 35, fat: 14, fib: 0.5, sug: 25, salt: 0.2, sat: 8 },
  { name: "Maltodekstrin", cal: 380, pro: 0, carb: 95, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Dekstroza", cal: 400, pro: 0, carb: 100, fat: 0, fib: 0, sug: 100, salt: 0, sat: 0 },
  { name: "Gejner", cal: 380, pro: 20, carb: 60, fat: 5, fib: 2, sug: 10, salt: 0.5, sat: 2 },
  { name: "BCAA", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Glutamin", cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, salt: 0, sat: 0 },
  { name: "Maskarpone", cal: 400, pro: 7, carb: 3, fat: 40, fib: 0, sug: 3, salt: 0.1, sat: 25 },
  { name: "Gorgonzola", cal: 350, pro: 21, carb: 2, fat: 29, fib: 0, sug: 0, salt: 1.5, sat: 19 },
  { name: "Halumi", cal: 320, pro: 22, carb: 2, fat: 25, fib: 0, sug: 1, salt: 1.8, sat: 17 },
  { name: "Pindjur", cal: 100, pro: 1.5, carb: 8, fat: 7, fib: 2, sug: 5, salt: 1, sat: 1 },
  { name: "Pančeta", cal: 450, pro: 15, carb: 0, fat: 45, fib: 0, sug: 0, salt: 2, sat: 15 },
  { name: "Sudžuk", cal: 400, pro: 20, carb: 2, fat: 35, fib: 0, sug: 1, salt: 2.5, sat: 14 },
  { name: "Ražnjići", cal: 250, pro: 20, carb: 2, fat: 18, fib: 0, sug: 1, salt: 1.5, sat: 6 }
];

async function main() {
  console.log("Popunjavam poslednje preostale namirnice...");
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
      console.log(`✅ Ažurirano: ${item.name}`);
    }
  }

  console.log(`\n--- ZAVRŠENO ---`);
  console.log(`Uspešno ručno ažurirano: ${updated} namirnica!`);
}

main().finally(() => prisma.$disconnect());
