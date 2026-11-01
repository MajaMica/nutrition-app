import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const missingFoods = [
  // --- VOĆE ---
  { name: "Banana", nameEn: "Banana", category: "fruits", icon: "🍌" },
  { name: "Narandža", nameEn: "Orange", category: "fruits", icon: "🍊" },
  { name: "Mandarina", nameEn: "Tangerine", category: "fruits", icon: "🍊" },
  { name: "Limun", nameEn: "Lemon", category: "fruits", icon: "🍋" },
  { name: "Lajm", nameEn: "Lime", category: "fruits", icon: "🍋" },
  { name: "Breskva", nameEn: "Peach", category: "fruits", icon: "🍑" },
  { name: "Kruška", nameEn: "Pear", category: "fruits", icon: "🍐" },
  { name: "Šljiva", nameEn: "Plum", category: "fruits", icon: "🫐" },
  { name: "Lubenica", nameEn: "Watermelon", category: "fruits", icon: "🍉" },
  { name: "Dinja", nameEn: "Melon", category: "fruits", icon: "🍈" },
  { name: "Kivi", nameEn: "Kiwi", category: "fruits", icon: "🥝" },
  { name: "Mango", nameEn: "Mango", category: "fruits", icon: "🥭" },
  { name: "Ananas", nameEn: "Pineapple", category: "fruits", icon: "🍍" },
  { name: "Višnja", nameEn: "Sour cherry", category: "fruits", icon: "🍒" },
  { name: "Trešnja", nameEn: "Sweet cherry", category: "fruits", icon: "🍒" },
  { name: "Smokva", nameEn: "Fig", category: "fruits", icon: "🫐" },

  // --- SOSOVI I ZAČINI ---
  { name: "Kečap", nameEn: "Ketchup", category: "oils", icon: "🍅" },
  { name: "Majonez", nameEn: "Mayonnaise", category: "oils", icon: "🥚" },
  { name: "Senf", nameEn: "Mustard", category: "oils", icon: "🌭" },
  { name: "Soja sos", nameEn: "Soy sauce", category: "oils", icon: "🍶" },
  { name: "Vegeta", nameEn: "Vegeta seasoning", category: "oils", icon: "🧂" },
  { name: "Biber crni", nameEn: "Black pepper", category: "oils", icon: "🌑" },
  { name: "Biber beli", nameEn: "White pepper", category: "oils", icon: "⚪" },
  { name: "Aleva paprika", nameEn: "Paprika powder", category: "oils", icon: "🌶️" },
  { name: "Cimet", nameEn: "Cinnamon", category: "oils", icon: "🪵" },
  { name: "Origano", nameEn: "Oregano", category: "oils", icon: "🌿" },
  { name: "Bosiljak", nameEn: "Basil", category: "oils", icon: "🌿" },
  { name: "Peršun", nameEn: "Parsley", category: "oils", icon: "🌿" },
  { name: "Lovorov list", nameEn: "Bay leaf", category: "oils", icon: "🍃" },
  { name: "Soda bikarbona", nameEn: "Baking soda", category: "oils", icon: "🧂" },
  { name: "Prah za pecivo", nameEn: "Baking powder", category: "oils", icon: "🧂" },
  { name: "Kvasac", nameEn: "Yeast", category: "oils", icon: "🍞" },
  { name: "Vanilin šećer", nameEn: "Vanilla sugar", category: "sweets", icon: "🍬" },
  { name: "Kakao", nameEn: "Cocoa powder", category: "sweets", icon: "🍫" },

  // --- DOMAĆI SPECIJALITETI ---
  { name: "Kajmak", nameEn: "Kajmak", category: "dairy", icon: "🧈" },
  { name: "Proja", nameEn: "Cornbread", category: "traditional", icon: "🍞" },
  { name: "Gibanica", nameEn: "Gibanica pie", category: "traditional", icon: "🥧" },
  { name: "Sarma", nameEn: "Sarma (stuffed cabbage)", category: "traditional", icon: "🥬" },
  { name: "Punjena paprika", nameEn: "Stuffed peppers", category: "traditional", icon: "🫑" },
  { name: "Đuveč", nameEn: "Djuvec rice", category: "traditional", icon: "🍲" },
  { name: "Karađorđeva šnicla", nameEn: "Karadjordje schnitzel", category: "traditional", icon: "🥩" },
  { name: "Pohovana piletina", nameEn: "Breaded chicken", category: "traditional", icon: "🍗" },
  { name: "Rinflajš", nameEn: "Rinflajs (stuffed beef)", category: "traditional", icon: "🥩" },
  { name: "Podvarak", nameEn: "Podvarak (baked sauerkraut)", category: "traditional", icon: "🥬" },
  { name: "Pita sa sirom", nameEn: "Cheese pie", category: "traditional", icon: "🥧" },
  { name: "Burek", nameEn: "Burek", category: "traditional", icon: "🥟" },
  { name: "Palačinke", nameEn: "Pancakes", category: "traditional", icon: "🥞" },
];

async function main() {
  console.log("Dodajem nove namirnice...");
  let added = 0;
  let skipped = 0;

  for (const item of missingFoods) {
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