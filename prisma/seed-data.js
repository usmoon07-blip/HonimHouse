const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

module.exports = [
  {
    name: 'Margarita',
    description: 'Klassik italyan pizzasi: pomidor sousi, yangi motsarella va rayhon.',
    ingredients: ['Pomidor sousi', 'Motsarella pishlog\'i', 'Yangi rayhon', 'Zaytun moyi'],
    imageUrl: img('photo-1574071318508-1cdbab80d002'),
    oldPrice: 75000,
    newPrice: 59000,
    category: 'Klassik',
  },
  {
    name: 'Peperoni',
    description: 'Achchiqroq peperoni kolbasasi va ko\'p pishloq bilan sevimli pizza.',
    ingredients: ['Pomidor sousi', 'Peperoni', 'Motsarella pishlog\'i', 'Oregano'],
    imageUrl: img('photo-1628840042765-356cda07504e'),
    oldPrice: 89000,
    newPrice: 72000,
    category: 'Go\'shtli',
  },
  {
    name: 'Qazi pizza',
    description: 'Milliy ta\'m: qazi, bulg\'or qalampiri va qizarib pishgan pishloq.',
    ingredients: ['Maxsus sous', 'Qazi', 'Bulg\'or qalampiri', 'Piyoz', 'Motsarella pishlog\'i'],
    imageUrl: img('photo-1565299624946-b28f40a0ae38'),
    oldPrice: 105000,
    newPrice: 89000,
    category: 'Go\'shtli',
  },
  {
    name: 'Pishloqli',
    description: 'To\'rt xil pishloqning mukammal uyg\'unligi — pishloq sevuvchilar uchun.',
    ingredients: ['Qaymoqli sous', 'Motsarella', 'Chedder', 'Parmezan', 'Dor blyu'],
    imageUrl: img('photo-1513104890138-7c749659a591'),
    oldPrice: 95000,
    newPrice: 79000,
    category: 'Pishloqli',
  },
];
