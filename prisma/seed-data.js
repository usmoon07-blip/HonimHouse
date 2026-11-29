const fs = require('fs');
const path = require('path');

const products = [
  {
    image: 'dish-1.jpg',
    name: "Go'shtli honim", nameRu: 'Ханум с мясом', nameEn: 'Khanum with meat',
    description: "Yupqa yoyilgan xamirga o'ralgan mol go'shti va piyoz — bug'da pishgan an'anaviy honim.",
    descriptionRu: 'Тонкое тесто с говядиной и луком — традиционный ханум, приготовленный на пару.',
    descriptionEn: 'Thin rolled dough filled with beef and onion — traditional steamed khanum.',
    ingredients: ['Yupqa xamir', "Mol go'shti", 'Piyoz', "Dumba yog'i", 'Ziravorlar'],
    ingredientsRu: ['Тонкое тесто', 'Говядина', 'Лук', 'Курдючный жир', 'Специи'],
    ingredientsEn: ['Thin dough', 'Beef', 'Onion', 'Tail fat', 'Spices'],
    oldPrice: 65000, newPrice: 55000,
    category: "Go'shtli", categoryRu: 'Мясные', categoryEn: 'Meat',
    badge: 'Hit', sortOrder: 1,
  },
  {
    image: 'dish-2.jpg',
    name: 'Kartoshkali honim', nameRu: 'Ханум с картофелем', nameEn: 'Potato khanum',
    description: "Yumshoq kartoshka va qovurilgan piyoz bilan to'yimli honim.",
    descriptionRu: 'Сытный ханум с нежным картофелем и жареным луком.',
    descriptionEn: 'Hearty khanum with soft potato and fried onion.',
    ingredients: ['Yupqa xamir', 'Kartoshka', 'Piyoz', "Sariyog'", 'Qora murch'],
    ingredientsRu: ['Тонкое тесто', 'Картофель', 'Лук', 'Сливочное масло', 'Чёрный перец'],
    ingredientsEn: ['Thin dough', 'Potato', 'Onion', 'Butter', 'Black pepper'],
    oldPrice: 45000, newPrice: 38000,
    category: 'Sabzavotli', categoryRu: 'Овощные', categoryEn: 'Vegetable',
    sortOrder: 2,
  },
  {
    image: 'dish-3.jpg',
    name: 'Qovoqli honim', nameRu: 'Ханум с тыквой', nameEn: 'Pumpkin khanum',
    description: "Shirinroq qovoq va piyozning uyg'unligi — kuz-qishning sevimli ta'mi.",
    descriptionRu: 'Сочетание сладкой тыквы и лука — любимый вкус осени и зимы.',
    descriptionEn: 'Sweet pumpkin and onion — a favourite taste of autumn and winter.',
    ingredients: ['Yupqa xamir', 'Qovoq', 'Piyoz', "Dumba yog'i", 'Zira'],
    ingredientsRu: ['Тонкое тесто', 'Тыква', 'Лук', 'Курдючный жир', 'Зира'],
    ingredientsEn: ['Thin dough', 'Pumpkin', 'Onion', 'Tail fat', 'Cumin'],
    oldPrice: 48000, newPrice: 42000,
    category: 'Sabzavotli', categoryRu: 'Овощные', categoryEn: 'Vegetable',
    badge: 'Yangi', sortOrder: 3,
  },
  {
    image: 'dish-4.jpg',
    name: "Ko'katli honim", nameRu: 'Ханум с зеленью', nameEn: 'Herb khanum',
    description: "Ismaloq, shivit va kashnichdan tayyorlangan yengil va xushbo'y honim.",
    descriptionRu: 'Лёгкий и ароматный ханум со шпинатом, укропом и кинзой.',
    descriptionEn: 'Light and fragrant khanum with spinach, dill and coriander.',
    ingredients: ['Yupqa xamir', 'Ismaloq', 'Shivit', 'Kashnich', 'Piyoz'],
    ingredientsRu: ['Тонкое тесто', 'Шпинат', 'Укроп', 'Кинза', 'Лук'],
    ingredientsEn: ['Thin dough', 'Spinach', 'Dill', 'Coriander', 'Onion'],
    oldPrice: 42000, newPrice: 36000,
    category: 'Sabzavotli', categoryRu: 'Овощные', categoryEn: 'Vegetable',
    sortOrder: 4,
  },
];

const stories = [
  {
    image: 'story-1.jpg', sortOrder: 1,
    title: 'Aksiya', titleRu: 'Акция', titleEn: 'Promo',
    text: 'Har 2 porsiya honimga qatiq bepul!', textRu: 'К каждым 2 порциям ханума — катык бесплатно!', textEn: 'Free qatiq with every 2 portions of khanum!',
  },
  {
    image: 'story-2.jpg', sortOrder: 2,
    title: 'Yangi', titleRu: 'Новинка', titleEn: 'New',
    text: "Yangi ta'm: qovoqli honim", textRu: 'Новый вкус: ханум с тыквой', textEn: 'New taste: pumpkin khanum',
  },
  {
    image: 'story-3.jpg', sortOrder: 3,
    title: 'Tezkor', titleRu: 'Быстро', titleEn: 'Fast',
    text: 'Issiqqina holda 40 daqiqada yetkazamiz', textRu: 'Доставим горячим за 40 минут', textEn: 'Delivered hot in 40 minutes',
  },
  {
    image: 'story-4.jpg', sortOrder: 4,
    title: "Uy ta'mi", titleRu: 'Домашний вкус', titleEn: 'Home taste',
    text: 'Xamir har kuni yangi yoyiladi', textRu: 'Тесто раскатываем свежим каждый день', textEn: 'Dough is rolled fresh every day',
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
