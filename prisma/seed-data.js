const img = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const products = [
  {
    name: 'Margarita', nameRu: 'Маргарита', nameEn: 'Margherita',
    description: 'Klassik italyan pizzasi: pomidor sousi, yangi motsarella va rayhon.',
    descriptionRu: 'Классическая итальянская пицца: томатный соус, свежая моцарелла и базилик.',
    descriptionEn: 'Classic Italian pizza: tomato sauce, fresh mozzarella and basil.',
    ingredients: ['Pomidor sousi', "Motsarella pishlog'i", 'Yangi rayhon', 'Zaytun moyi'],
    ingredientsRu: ['Томатный соус', 'Моцарелла', 'Свежий базилик', 'Оливковое масло'],
    ingredientsEn: ['Tomato sauce', 'Mozzarella', 'Fresh basil', 'Olive oil'],
    imageUrl: img('photo-1574071318508-1cdbab80d002'),
    oldPrice: 75000, newPrice: 59000,
    category: 'Klassik', categoryRu: 'Классика', categoryEn: 'Classic',
    badge: 'Hit', sortOrder: 1,
  },
  {
    name: 'Peperoni', nameRu: 'Пепперони', nameEn: 'Pepperoni',
    description: "Achchiqroq peperoni kolbasasi va ko'p pishloq bilan sevimli pizza.",
    descriptionRu: 'Любимая пицца с острой колбасой пепперони и большим количеством сыра.',
    descriptionEn: 'A favourite pizza with spicy pepperoni and plenty of cheese.',
    ingredients: ['Pomidor sousi', 'Peperoni', "Motsarella pishlog'i", 'Oregano'],
    ingredientsRu: ['Томатный соус', 'Пепперони', 'Моцарелла', 'Орегано'],
    ingredientsEn: ['Tomato sauce', 'Pepperoni', 'Mozzarella', 'Oregano'],
    imageUrl: img('photo-1628840042765-356cda07504e'),
    oldPrice: 89000, newPrice: 72000,
    category: "Go'shtli", categoryRu: 'Мясные', categoryEn: 'Meat',
    sortOrder: 2,
  },
  {
    name: 'Qazi pizza', nameRu: 'Пицца с кази', nameEn: 'Qazi pizza',
    description: "Milliy ta'm: qazi, bulg'or qalampiri va qizarib pishgan pishloq.",
    descriptionRu: 'Национальный вкус: кази, болгарский перец и румяный сыр.',
    descriptionEn: 'A national flavour: qazi sausage, bell pepper and golden cheese.',
    ingredients: ['Maxsus sous', 'Qazi', "Bulg'or qalampiri", 'Piyoz', "Motsarella pishlog'i"],
    ingredientsRu: ['Фирменный соус', 'Кази', 'Болгарский перец', 'Лук', 'Моцарелла'],
    ingredientsEn: ['House sauce', 'Qazi', 'Bell pepper', 'Onion', 'Mozzarella'],
    imageUrl: img('photo-1565299624946-b28f40a0ae38'),
    oldPrice: 105000, newPrice: 89000,
    category: "Go'shtli", categoryRu: 'Мясные', categoryEn: 'Meat',
    badge: 'Yangi', sortOrder: 3,
  },
  {
    name: 'Pishloqli', nameRu: 'Сырная', nameEn: 'Four cheese',
    description: "To'rt xil pishloqning mukammal uyg'unligi — pishloq sevuvchilar uchun.",
    descriptionRu: 'Идеальное сочетание четырёх сыров — для любителей сыра.',
    descriptionEn: 'A perfect blend of four cheeses — for true cheese lovers.',
    ingredients: ['Qaymoqli sous', 'Motsarella', 'Chedder', 'Parmezan', 'Dor blyu'],
    ingredientsRu: ['Сливочный соус', 'Моцарелла', 'Чеддер', 'Пармезан', 'Дор блю'],
    ingredientsEn: ['Cream sauce', 'Mozzarella', 'Cheddar', 'Parmesan', 'Dor blue'],
    imageUrl: img('photo-1513104890138-7c749659a591'),
    oldPrice: 95000, newPrice: 79000,
    category: 'Pishloqli', categoryRu: 'Сырные', categoryEn: 'Cheese',
    sortOrder: 4,
  },
];

const stories = [
  {
    title: 'Aksiya', titleRu: 'Акция', titleEn: 'Promo',
    text: 'Har 2-pizzaga 20% chegirma! 🔥', textRu: 'Скидка 20% на каждую вторую пиццу! 🔥', textEn: '20% off every second pizza! 🔥',
    imageUrl: img('photo-1513104890138-7c749659a591', 600), sortOrder: 1,
  },
  {
    title: 'Yangi', titleRu: 'Новинка', titleEn: 'New',
    text: "Yangi ta'm: Qazi pizza 🇺🇿", textRu: 'Новый вкус: пицца с кази 🇺🇿', textEn: 'New taste: Qazi pizza 🇺🇿',
    imageUrl: img('photo-1565299624946-b28f40a0ae38', 600), sortOrder: 2,
  },
  {
    title: 'Tezkor', titleRu: 'Быстро', titleEn: 'Fast',
    text: '30 daqiqada yetkazamiz! ⏱', textRu: 'Доставим за 30 минут! ⏱', textEn: 'Delivered in 30 minutes! ⏱',
    imageUrl: img('photo-1574071318508-1cdbab80d002', 600), sortOrder: 3,
  },
  {
    title: 'Pishloq', titleRu: 'Сыр', titleEn: 'Cheese',
    text: "Ikki barobar pishloq — qo'shimcha to'lovsiz 🧀", textRu: 'Двойной сыр — без доплаты 🧀', textEn: 'Double cheese — at no extra cost 🧀',
    imageUrl: img('photo-1628840042765-356cda07504e', 600), sortOrder: 4,
  },
];

module.exports = { products, stories };
