const fs = require('fs');
const path = require('path');

const products = [
  {
    image: 'dish-2.jpg',
    name: 'Kartoshkali honim', nameRu: 'Ханум с картофелем', nameEn: 'Potato khanum',
    description: "Yupqa yoyilgan xamir ichida yumshoq kartoshka va piyoz — bug'da pishgan uy honimi.",
    descriptionRu: 'Тонкое тесто с нежным картофелем и луком — домашний ханум на пару.',
    descriptionEn: 'Thin dough with soft potato and onion — homemade steamed khanum.',
    ingredients: ['Yupqa xamir', 'Kartoshka', 'Piyoz', "Sariyog'", 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Картофель', 'Лук', 'Сливочное масло', 'Специи'],
    ingredientsEn: ['Thin dough', 'Potato', 'Onion', 'Butter', 'Spices'],
    newPrice: 10000, portionSize: 10, boxPrice: 115000, trayPrice: 135000,
    category: 'Kartoshkali', categoryRu: 'С картофелем', categoryEn: 'Potato',
    sortOrder: 1,
  },
  {
    image: 'dish-3.jpg',
    name: "Go'sht-kartoshkali honim", nameRu: 'Ханум с мясом и картофелем', nameEn: 'Meat and potato khanum',
    description: "Mol go'shti va kartoshkaning to'yimli uyg'unligi.",
    descriptionRu: 'Сытное сочетание говядины и картофеля.',
    descriptionEn: 'A hearty mix of beef and potato.',
    ingredients: ['Yupqa xamir', "Mol go'shti", 'Kartoshka', 'Piyoz', 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Говядина', 'Картофель', 'Лук', 'Специи'],
    ingredientsEn: ['Thin dough', 'Beef', 'Potato', 'Onion', 'Spices'],
    newPrice: 12000, portionSize: 10, boxPrice: 135000, trayPrice: 150000,
    category: "Go'shtli", categoryRu: 'Мясные', categoryEn: 'Meat',
    badge: 'Hit', sortOrder: 2,
  },
  {
    image: 'dish-1.jpg',
    name: "Go'shtli honim", nameRu: 'Ханум с мясом', nameEn: 'Meat khanum',
    description: "Mol go'shti, piyoz va dumba — an'anaviy go'shtli honim.",
    descriptionRu: 'Говядина, лук и курдюк — традиционный мясной ханум.',
    descriptionEn: 'Beef, onion and tail fat — traditional meat khanum.',
    ingredients: ['Yupqa xamir', "Mol go'shti", 'Piyoz', "Dumba yog'i", 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Говядина', 'Лук', 'Курдючный жир', 'Специи'],
    ingredientsEn: ['Thin dough', 'Beef', 'Onion', 'Tail fat', 'Spices'],
    newPrice: 15000, portionSize: 10, boxPrice: 165000, trayPrice: 180000,
    category: "Go'shtli", categoryRu: 'Мясные', categoryEn: 'Meat',
    sortOrder: 3,
  },
  {
    image: 'dish-4.jpg',
    name: 'Hasibli honim', nameRu: 'Ханум с хасыпом', nameEn: 'Hasib khanum',
    description: "Uy hasibi bilan tayyorlangan o'ziga xos honim.",
    descriptionRu: 'Особый ханум с домашним хасыпом.',
    descriptionEn: 'A special khanum with homemade hasib sausage.',
    ingredients: ['Yupqa xamir', 'Uy hasibi', 'Piyoz', 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Домашний хасып', 'Лук', 'Специи'],
    ingredientsEn: ['Thin dough', 'Homemade hasib', 'Onion', 'Spices'],
    newPrice: 8000, portionSize: 15, boxPrice: 135000, trayPrice: 150000,
    category: 'Hasibli', categoryRu: 'С хасыпом', categoryEn: 'Hasib',
    sortOrder: 4,
  },
  {
    image: 'dish-1.jpg',
    name: "Go'shtli manti", nameRu: 'Манты с мясом', nameEn: 'Meat manti',
    description: "Mol go'shti va piyozdan tayyorlangan, bug'da pishgan an'anaviy manti.",
    descriptionRu: 'Традиционные манты на пару с говядиной и луком.',
    descriptionEn: 'Traditional steamed manti with beef and onion.',
    ingredients: ['Yupqa xamir', "Mol go'shti", 'Piyoz', "Dumba yog'i", 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Говядина', 'Лук', 'Курдючный жир', 'Специи'],
    ingredientsEn: ['Thin dough', 'Beef', 'Onion', 'Tail fat', 'Spices'],
    newPrice: 12000, portionSize: 20, boxPrice: 245000, trayPrice: 260000,
    category: 'Manti', categoryRu: 'Манты', categoryEn: 'Manti',
    sortOrder: 5,
  },
  {
    image: 'dish-3.jpg',
    name: "Kartoshka-go'shtli manti", nameRu: 'Манты с мясом и картофелем', nameEn: 'Meat and potato manti',
    description: "Mol go'shti va kartoshkali yumshoq manti.",
    descriptionRu: 'Нежные манты с говядиной и картофелем.',
    descriptionEn: 'Soft manti with beef and potato.',
    ingredients: ['Yupqa xamir', "Mol go'shti", 'Kartoshka', 'Piyoz', 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Говядина', 'Картофель', 'Лук', 'Специи'],
    ingredientsEn: ['Thin dough', 'Beef', 'Potato', 'Onion', 'Spices'],
    newPrice: 10000, portionSize: 20, boxPrice: 205000, trayPrice: 220000,
    category: 'Manti', categoryRu: 'Манты', categoryEn: 'Manti',
    sortOrder: 6,
  },
  {
    image: 'dish-4.jpg',
    name: 'Qovoqli manti', nameRu: 'Манты с тыквой', nameEn: 'Pumpkin manti',
    description: 'Shirin qovoq va piyozli yengil manti.',
    descriptionRu: 'Лёгкие манты со сладкой тыквой и луком.',
    descriptionEn: 'Light manti with sweet pumpkin and onion.',
    ingredients: ['Yupqa xamir', 'Qovoq', 'Piyoz', "Dumba yog'i", 'Zira'],
    ingredientsRu: ['Тонкое тесто', 'Тыква', 'Лук', 'Курдючный жир', 'Зира'],
    ingredientsEn: ['Thin dough', 'Pumpkin', 'Onion', 'Tail fat', 'Cumin'],
    newPrice: 8000, portionSize: 20, boxPrice: 165000, trayPrice: 180000,
    category: 'Manti', categoryRu: 'Манты', categoryEn: 'Manti',
    badge: 'Yangi', sortOrder: 7,
  },
  {
    image: 'dish-2.jpg',
    name: 'Honim xamiri (1 kg)', nameRu: 'Тесто для ханума (1 кг)', nameEn: 'Khanum dough (1 kg)',
    description: 'Uyda honim yoki manti tayyorlash uchun yangi qorilgan xamir.',
    descriptionRu: 'Свежее тесто для приготовления ханума или мантов дома.',
    descriptionEn: 'Freshly kneaded dough for making khanum or manti at home.',
    ingredients: ['Un', 'Suv', 'Tuz'],
    ingredientsRu: ['Мука', 'Вода', 'Соль'],
    ingredientsEn: ['Flour', 'Water', 'Salt'],
    newPrice: 25000, portionSize: 1,
    category: 'Xamir', categoryRu: 'Тесто', categoryEn: 'Dough',
    sortOrder: 8,
  },
];

const stories = [
  {
    image: 'story-1.jpg', sortOrder: 1,
    title: 'Laganda', titleRu: 'На ляган', titleEn: 'Platter',
    text: 'Laganda buyurtma qiling — mehmonlar uchun ideal!', textRu: 'Закажите на лягане — идеально для гостей!', textEn: 'Order on a lagan platter — perfect for guests!',
  },
  {
    image: 'story-2.jpg', sortOrder: 2,
    title: 'Hasibli', titleRu: 'С хасыпом', titleEn: 'Hasib',
    text: 'Hasibli honim — uy hasibi bilan', textRu: 'Ханум с домашним хасыпом', textEn: 'Khanum with homemade hasib',
  },
  {
    image: 'story-3.jpg', sortOrder: 3,
    title: '2 soat', titleRu: '2 часа', titleEn: '2 hours',
    text: 'Buyurtma asosida tayyorlaymiz — kamida 2 soat oldin buyurtma bering', textRu: 'Готовим под заказ — закажите минимум за 2 часа', textEn: 'Made to order — please order at least 2 hours ahead',
  },
  {
    image: 'story-4.jpg', sortOrder: 4,
    title: "Uy ta'mi", titleRu: 'Домашний вкус', titleEn: 'Home taste',
    text: "Honim House — uy ta'mi, mehr bilan!", textRu: 'Honim House — домашний вкус, с любовью!', textEn: 'Honim House — home taste, made with love!',
  },
];

const IMG_DIR = path.join(__dirname, 'seed-images');

/** Rasmni bazaga (Upload) yozib, /uploads/<id> manzilini qaytaradi */
async function storeImage(prisma, file) {
  const data = fs.readFileSync(path.join(IMG_DIR, file));
  const row = await prisma.upload.create({ data: { mimeType: 'image/jpeg', data, size: data.length }, select: { id: true } });
  return `/uploads/${row.id}`;
}

async function withImage(prisma, item) {
  const { image, ...rest } = item;
  return { ...rest, imageUrl: await storeImage(prisma, image) };
}

/** Baza bo'sh bo'lsa — 4 ta honim va 4 ta story yoziladi */
async function seedIfEmpty(prisma, log = console.log) {
  if ((await prisma.product.count()) === 0) {
    for (const p of products) await prisma.product.create({ data: await withImage(prisma, p) });
    log(`Baza bo'sh edi — ${products.length} ta taom qo'shildi`);
  }
  if ((await prisma.story.count()) === 0) {
    for (const s of stories) await prisma.story.create({ data: await withImage(prisma, s) });
    log(`${stories.length} ta story qo'shildi`);
  }
}

module.exports = { products, stories, seedIfEmpty };
