import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const newFoods = [
  // MESO I PRERAĐEVINE
  { name: "Svinjska plećka", nameEn: "Pork shoulder", category: "meat", icon: "🥩" },
  { name: "Svinjska rebra (sveža)", nameEn: "Fresh pork ribs", category: "meat", icon: "🥩" },
  { name: "Pileće butine (karabatak)", nameEn: "Chicken thighs", category: "meat", icon: "🍗" },
  { name: "Goveđi jezik", nameEn: "Beef tongue", category: "meat", icon: "🥩" },
  { name: "Ćureći batak", nameEn: "Turkey leg", category: "meat", icon: "🍗" },
  { name: "Domaća kobasica (sveža)", nameEn: "Fresh sausage", category: "meat", icon: "🌭" },
  { name: "Suvi vrat", nameEn: "Dry pork neck", category: "meat", icon: "🥓" },
  { name: "Dimljeni vrat", nameEn: "Smoked pork neck", category: "meat", icon: "🥓" },
  { name: "Pančeta", nameEn: "Pancetta", category: "meat", icon: "🥓" },
  { name: "Sudžuk", nameEn: "Sudzhuk", category: "meat", icon: "🌭" },
  { name: "Krvavica", nameEn: "Blood sausage", category: "meat", icon: "🌭" },
  { name: "Svinjska hrenovka / viršla", nameEn: "Pork hot dog", category: "meat", icon: "🌭" },
  { name: "Pileća hrenovka", nameEn: "Chicken hot dog", category: "meat", icon: "🌭" },
  { name: "Ćureća šunka", nameEn: "Turkey ham", category: "meat", icon: "🦃" },
  { name: "Zečetina", nameEn: "Rabbit meat", category: "meat", icon: "🐇" },
  { name: "Patka (but)", nameEn: "Duck leg", category: "meat", icon: "🦆" },
  { name: "Ražnjići", nameEn: "Shish kebab", category: "traditional", icon: "🍢" },

  // RIBA I MORSKI PLODOVI
  { name: "Šaran", nameEn: "Carp", category: "fish", icon: "🐟" },
  { name: "Smuđ", nameEn: "Pike perch", category: "fish", icon: "🐟" },
  { name: "Som", nameEn: "Catfish", category: "fish", icon: "🐟" },
  { name: "Haringa", nameEn: "Herring", category: "fish", icon: "🐟" },
  { name: "Dimljeni losos", nameEn: "Smoked salmon", category: "fish", icon: "🐟" },
  { name: "Surimi (rakovi štapići)", nameEn: "Surimi", category: "fish", icon: "🦀" },
  { name: "Hobotnica", nameEn: "Octopus", category: "seafood", icon: "🐙" },

  // MLEČNI PROIZVODI
  { name: "Cottage sir (zrnasti)", nameEn: "Cottage cheese", category: "dairy", icon: "🧀" },
  { name: "Rikota", nameEn: "Ricotta", category: "dairy", icon: "🧀" },
  { name: "Urda", nameEn: "Urda cheese", category: "dairy", icon: "🧀" },
  { name: "Trapist", nameEn: "Trappist cheese", category: "dairy", icon: "🧀" },
  { name: "Ementaler", nameEn: "Emmental cheese", category: "dairy", icon: "🧀" },
  { name: "Edamer", nameEn: "Edam cheese", category: "dairy", icon: "🧀" },
  { name: "Čedar", nameEn: "Cheddar", category: "dairy", icon: "🧀" },
  { name: "Topljeni sir", nameEn: "Processed cheese", category: "dairy", icon: "🧀" },
  { name: "Krem sir", nameEn: "Cream cheese", category: "dairy", icon: "🧀" },
  { name: "Maskarpone", nameEn: "Mascarpone", category: "dairy", icon: "🧀" },
  { name: "Gorgonzola", nameEn: "Gorgonzola", category: "dairy", icon: "🧀" },
  { name: "Halumi", nameEn: "Halloumi", category: "dairy", icon: "🧀" },
  { name: "Sir iz mešine", nameEn: "Cheese from skin bag", category: "dairy", icon: "🧀" },
  { name: "Surutka", nameEn: "Whey", category: "dairy", icon: "🥛" },
  { name: "Čokoladno mleko", nameEn: "Chocolate milk", category: "dairy", icon: "🥛" },
  { name: "Prepeličija jaja", nameEn: "Quail eggs", category: "dairy", icon: "🥚" },

  // POVRĆE
  { name: "Feferone", nameEn: "Chili peppers", category: "veggies", icon: "🌶️" },
  { name: "Pindjur", nameEn: "Pindjur", category: "traditional", icon: "🍆" },
  { name: "Bamija", nameEn: "Okra", category: "veggies", icon: "🌿" },
  { name: "Artičoka", nameEn: "Artichoke", category: "veggies", icon: "🌿" },
  { name: "Raštan", nameEn: "Collard greens", category: "veggies", icon: "🥬" },
  { name: "Štavelj", nameEn: "Sorrel", category: "veggies", icon: "🌿" },
  { name: "Sušeni paradajz", nameEn: "Sun-dried tomatoes", category: "veggies", icon: "🍅" },
  { name: "Šitake pečurke", nameEn: "Shiitake mushrooms", category: "veggies", icon: "🍄" },
  { name: "Lisičarke", nameEn: "Chanterelle mushrooms", category: "veggies", icon: "🍄" },
  { name: "Pomfrit (smrznut)", nameEn: "Frozen french fries", category: "veggies", icon: "🍟" },

  // VOĆE
  { name: "Hurma (kaki)", nameEn: "Persimmon", category: "fruits", icon: "🟠" },
  { name: "Maracuja", nameEn: "Passion fruit", category: "fruits", icon: "🟣" },
  { name: "Aronija", nameEn: "Aronia berries", category: "fruits", icon: "🫐" },
  { name: "Zova (bazga)", nameEn: "Elderberry", category: "fruits", icon: "🫐" },
  { name: "Crna ribizla", nameEn: "Black currant", category: "fruits", icon: "🫐" },
  { name: "Goji bobice", nameEn: "Goji berries", category: "fruits", icon: "🔴" },
  { name: "Šumsko voće (smrznuto)", nameEn: "Frozen mixed berries", category: "fruits", icon: "🫐" },
  { name: "Suve brusnice", nameEn: "Dried cranberries", category: "fruits", icon: "🔴" },

  // ŽITARICE
  { name: "Musli", nameEn: "Muesli", category: "grains", icon: "🥣" },
  { name: "Granola", nameEn: "Granola", category: "grains", icon: "🥣" },
  { name: "Kukuruzne pahuljice", nameEn: "Corn flakes", category: "grains", icon: "🥣" },
  { name: "Kukuruzne galete", nameEn: "Corn cakes", category: "grains", icon: "🍘" },
  { name: "Ovsene mekinje", nameEn: "Oat bran", category: "grains", icon: "🌾" },
  { name: "Pšenične mekinje", nameEn: "Wheat bran", category: "grains", icon: "🌾" },
  { name: "Njoke", nameEn: "Gnocchi", category: "grains", icon: "🥟" },
  { name: "Kifla", nameEn: "Croissant roll", category: "grains", icon: "🥐" },
  { name: "Tost hleb", nameEn: "Toast bread", category: "grains", icon: "🍞" },
  { name: "Krekeri", nameEn: "Crackers", category: "grains", icon: "🍘" },
  { name: "Kokice", nameEn: "Popcorn", category: "grains", icon: "🍿" },

  // MAHUNARKE
  { name: "Edamame", nameEn: "Edamame", category: "legumes", icon: "🫛" },
  { name: "Tempeh", nameEn: "Tempeh", category: "legumes", icon: "🟫" },
  { name: "Seitan", nameEn: "Seitan", category: "legumes", icon: "🟫" },
  { name: "Pasulj crveni (kuvan)", nameEn: "Cooked red beans", category: "legumes", icon: "🫘" },
  { name: "Proteinska testenina", nameEn: "Protein pasta", category: "legumes", icon: "🍝" },

  // ORAŠASTI PLODOVI
  { name: "Makadamija", nameEn: "Macadamia nuts", category: "nuts", icon: "🥜" },
  { name: "Pekan orah", nameEn: "Pecans", category: "nuts", icon: "🥜" },
  { name: "Brazilski orah", nameEn: "Brazil nuts", category: "nuts", icon: "🥜" },
  { name: "Kesten", nameEn: "Chestnuts", category: "nuts", icon: "🌰" },
  { name: "Pinjoli", nameEn: "Pine nuts", category: "nuts", icon: "🥜" },
  { name: "Konopljine semenke", nameEn: "Hemp seeds", category: "nuts", icon: "🌱" },
  { name: "Bademov puter", nameEn: "Almond butter", category: "nuts", icon: "🥜" },
  { name: "Kokosovo brašno", nameEn: "Coconut flour", category: "nuts", icon: "🥥" },
  { name: "Bademovo brašno", nameEn: "Almond flour", category: "nuts", icon: "🥜" },

  // ULJA
  { name: "Repičino ulje", nameEn: "Rapeseed oil", category: "oils", icon: "🌻" },
  { name: "Ulje avokada", nameEn: "Avocado oil", category: "oils", icon: "🥑" },
  { name: "MCT ulje", nameEn: "MCT oil", category: "oils", icon: "🧪" },
  { name: "Riblje ulje (omega-3)", nameEn: "Fish oil", category: "oils", icon: "🐟" },
  { name: "Orahovo ulje", nameEn: "Walnut oil", category: "oils", icon: "🌰" },
  { name: "Ulje semenki grožđa", nameEn: "Grapeseed oil", category: "oils", icon: "🍇" },
  { name: "Kukuruzno ulje", nameEn: "Corn oil", category: "oils", icon: "🌽" },

  // ZAČINI I SOSOVI
  { name: "Morska so", nameEn: "Sea salt", category: "oils", icon: "🧂" },
  { name: "Vinsko sirće", nameEn: "Wine vinegar", category: "oils", icon: "🍷" },
  { name: "Limunska kiselina", nameEn: "Citric acid", category: "oils", icon: "🍋" },
  { name: "Kumin", nameEn: "Cumin", category: "oils", icon: "🌾" },
  { name: "Majoran", nameEn: "Marjoram", category: "oils", icon: "🌿" },
  { name: "Žalfija", nameEn: "Sage", category: "oils", icon: "🌿" },
  { name: "Ljuta paprika (mlevena)", nameEn: "Chili powder", category: "oils", icon: "🌶️" },
  { name: "Dimljena paprika", nameEn: "Smoked paprika", category: "oils", icon: "🌶️" },
  { name: "Luk u prahu", nameEn: "Onion powder", category: "oils", icon: "🧅" },
  { name: "Karanfilić", nameEn: "Cloves", category: "oils", icon: "🌿" },
  { name: "Koriander (mleveni)", nameEn: "Ground coriander", category: "oils", icon: "🌿" },
  { name: "Kari (curry)", nameEn: "Curry powder", category: "oils", icon: "🍛" },
  { name: "Garam masala", nameEn: "Garam masala", category: "oils", icon: "🍛" },
  { name: "Mak", nameEn: "Poppy seeds", category: "oils", icon: "🌑" },
  { name: "Siracha", nameEn: "Sriracha", category: "oils", icon: "🌶️" },
  { name: "Tabasko", nameEn: "Tabasco", category: "oils", icon: "🌶️" },
  { name: "Vorčester sos", nameEn: "Worcestershire sauce", category: "oils", icon: "🍶" },
  { name: "BBQ sos", nameEn: "BBQ sauce", category: "oils", icon: "🍖" },
  { name: "Paradajz sos", nameEn: "Tomato sauce", category: "oils", icon: "🍅" },
  { name: "Sos od belog luka", nameEn: "Garlic sauce", category: "oils", icon: "🧄" },

  // SUPLEMENTI I DESERTI
  { name: "Whey izolat", nameEn: "Whey isolate", category: "sweets", icon: "💪" },
  { name: "Biljni protein", nameEn: "Plant protein", category: "sweets", icon: "🌱" },
  { name: "BCAA", nameEn: "BCAA", category: "sweets", icon: "🧪" },
  { name: "Glutamin", nameEn: "Glutamine", category: "sweets", icon: "🧪" },
  { name: "Beta-alanin", nameEn: "Beta-alanine", category: "sweets", icon: "🧪" },
  { name: "Kofein (tablete)", nameEn: "Caffeine pills", category: "sweets", icon: "☕" },
  { name: "Maltodekstrin", nameEn: "Maltodextrin", category: "sweets", icon: "🧪" },
  { name: "Dekstroza", nameEn: "Dextrose", category: "sweets", icon: "🍬" },
  { name: "Gejner", nameEn: "Mass gainer", category: "sweets", icon: "💪" },
  { name: "Proteinski puding", nameEn: "Protein pudding", category: "sweets", icon: "🍮" },
  { name: "Granola pločica", nameEn: "Granola bar", category: "sweets", icon: "🍫" },
  { name: "Javorov sirup", nameEn: "Maple syrup", category: "sweets", icon: "🍁" },
  { name: "Agava sirup", nameEn: "Agave syrup", category: "sweets", icon: "🍯" },
  { name: "Pekmez", nameEn: "Pekmez", category: "sweets", icon: "🍯" },
  { name: "Marmelada", nameEn: "Marmalade", category: "sweets", icon: "🍓" },
  { name: "Halva", nameEn: "Halva", category: "sweets", icon: "🍬" },
  { name: "Rahat lokum", nameEn: "Turkish delight", category: "sweets", icon: "🍬" },

  // TRADICIONALNA JELA
  { name: "Tulumbe", nameEn: "Tulumbe", category: "traditional", icon: "🍩" },
  { name: "Krempita", nameEn: "Cream pie", category: "traditional", icon: "🍰" },
  { name: "Šampita", nameEn: "Shampita", category: "traditional", icon: "🍰" },
  { name: "Orasnice", nameEn: "Walnut cookies", category: "traditional", icon: "🍪" },
  { name: "Krofna", nameEn: "Donut", category: "traditional", icon: "🍩" },
  { name: "Štrudla sa jabukama", nameEn: "Apple strudel", category: "traditional", icon: "🥧" },
  { name: "Zeljanica", nameEn: "Spinach pie", category: "traditional", icon: "🥧" },
  { name: "Pita sa mesom", nameEn: "Meat pie", category: "traditional", icon: "🥧" },
  { name: "Tikvenica", nameEn: "Pumpkin pie", category: "traditional", icon: "🥧" },
  { name: "Sirnica", nameEn: "Cheese pie", category: "traditional", icon: "🥧" },
  { name: "Ćufte u paradajz sosu", nameEn: "Meatballs in tomato sauce", category: "traditional", icon: "🍲" },
  { name: "Srpska salata", nameEn: "Serbian salad", category: "traditional", icon: "🥗" },
  { name: "Šopska salata", nameEn: "Shopska salad", category: "traditional", icon: "🥗" },
  { name: "Urnebes salata", nameEn: "Urnebes salad", category: "traditional", icon: "🌶️" },
  { name: "Ruska salata", nameEn: "Russian salad", category: "traditional", icon: "🥗" },
  { name: "Pilav", nameEn: "Pilaf", category: "traditional", icon: "🍚" },
  { name: "Pileća supa", nameEn: "Chicken soup", category: "traditional", icon: "🍲" },
  { name: "Teleća čorba", nameEn: "Veal soup", category: "traditional", icon: "🍲" },
  { name: "Čorba od povrća", nameEn: "Vegetable soup", category: "traditional", icon: "🍲" },
  { name: "Ćorbasti pasulj", nameEn: "Bean soup", category: "traditional", icon: "🍲" },

  // PIĆA
  { name: "Šljivovica", nameEn: "Plum brandy", category: "drinks", icon: "🥃" },
  { name: "Lozovača", nameEn: "Grape brandy", category: "drinks", icon: "🥃" },
  { name: "Viski", nameEn: "Whiskey", category: "drinks", icon: "🥃" },
  { name: "Votka", nameEn: "Vodka", category: "drinks", icon: "🍸" },
  { name: "Mineralna voda", nameEn: "Mineral water", category: "drinks", icon: "💧" },
  { name: "Čaj crni", nameEn: "Black tea", category: "drinks", icon: "🍵" },
  { name: "Čaj od nane", nameEn: "Mint tea", category: "drinks", icon: "🍵" },
  { name: "Čaj od kamilice", nameEn: "Chamomile tea", category: "drinks", icon: "🍵" },
  { name: "Instant kafa", nameEn: "Instant coffee", category: "drinks", icon: "☕" },
  { name: "Energetski napitak", nameEn: "Energy drink", category: "drinks", icon: "⚡" },
  { name: "Sok od paradajza", nameEn: "Tomato juice", category: "drinks", icon: "🍅" },
  { name: "Ledeni čaj", nameEn: "Iced tea", category: "drinks", icon: "🧊" },
  { name: "Limunada", nameEn: "Lemonade", category: "drinks", icon: "🍋" },
  { name: "Gazirani sok", nameEn: "Soda", category: "drinks", icon: "🥤" },
  { name: "Kokosova voda", nameEn: "Coconut water", category: "drinks", icon: "🥥" },
  { name: "Kompot", nameEn: "Compote", category: "drinks", icon: "🍹" },
  { name: "Bezalkoholno pivo", nameEn: "Non-alcoholic beer", category: "drinks", icon: "🍺" },
  { name: "Boza", nameEn: "Boza", category: "drinks", icon: "🥤" },
  { name: "Sirup od zove", nameEn: "Elderflower syrup", category: "drinks", icon: "🍯" },
];

async function main() {
  console.log("🧹 1. Uklanjam smeće i typo greške...");
  await prisma.food.deleteMany({
    where: { OR: [{ name: 'test' }, { name: 'Yamamoti Iso' }, { name: 'Leblenija Deleze u konzervi' }] }
  });

  console.log("🧹 2. Tražim i uklanjam sve duplikate...");
  const allFoods = await prisma.food.findMany({ orderBy: { createdAt: 'asc' } });
  const seen = new Set();
  const toDelete = [];

  for (const food of allFoods) {
    const key = food.name.trim().toLowerCase();
    if (seen.has(key)) {
      toDelete.push(food.id);
    } else {
      seen.add(key);
    }
  }

  if (toDelete.length > 0) {
    await prisma.food.deleteMany({ where: { id: { in: toDelete } } });
    console.log(`✅ Obrisano ${toDelete.length} duplikata.`);
  } else {
    console.log("✅ Nema duplikata.");
  }

  console.log("📦 3. Dodajem preko 150 novih namirnica...");
  let added = 0;
  let skipped = 0;

  for (const item of newFoods) {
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
        calories: 0, protein: 0, carbs: 0, fat: 0,
      }
    });
    added++;
  }

  console.log(`✅ Dodato novih: ${added}`);
  console.log(`⏩ Preskočeno (već postoje): ${skipped}`);
}

main().finally(() => prisma.$disconnect());
