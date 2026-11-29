export const LANGS = [
  { id: 'uz', label: "O'zbekcha", short: 'UZ' },
  { id: 'ru', label: 'Русский', short: 'RU' },
  { id: 'en', label: 'English', short: 'EN' },
];

export function normalizeLang(code) {
  const c = String(code || '').toLowerCase().slice(0, 2);
  if (['ru', 'uk', 'be', 'kk'].includes(c)) return 'ru';
  if (c === 'en') return 'en';
  return 'uz';
}

export function detectLang() {
  return normalizeLang(window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code || 'uz');
}

/** Tarjima maydoni: L(product, 'name', 'ru') → product.nameRu || product.name */
export function L(obj, field, lang) {
  if (!obj) return '';
  const v = lang === 'ru' ? obj[`${field}Ru`] : lang === 'en' ? obj[`${field}En`] : null;
  if (Array.isArray(v) ? v.length : v) return v;
  return obj[field];
}

const DICT = {
  uz: {
    v_piece: '1 dona', v_box: 'Bir martalik idishda', v_tray: 'Laganda', pcs: '{n} dona', perPiece: '1 dona — {price}',
    chooseVariant: 'Qanday buyurtma qilasiz?', deliveryTime: 'Yetkazish vaqti', day0: 'Bugun', day1: 'Ertaga', day2: 'Indinga',
    madeToOrder: "Honimlarimiz buyurtma asosida tayyorlanadi. Kamida 2 soat oldin buyurtma berishingizni so'raymiz.",
    errDelivery: 'Yetkazish vaqtini tanlang', noSlots: "Hozircha bo'sh vaqt yo'q", statKinds: 'xil honim', statLead: 'oldin buyurtma', statLeadVal: '2 soat', slogan: "Uy ta'mi, mehr bilan", madeWithLove: 'Mehr bilan tayyorlangan',
    extraOffer: "Bunga qo'shimcha ravishda <b>{name}</b>ni atigi <b>{price}</b>ga qo'shasizmi?",
    ob1Title: 'Sizni ochlik qiynayaptimi?', ob1Text: 'Biz issiqqina honimni tezkor yetkazamiz.',
    ob2Title: 'Bu qanday ishlaydi?', ob2Text: 'Tanlang, buyurtma bering va rohatlaning.',
    ob3Title: '10,000+ odam', ob3Text: 'allaqachon biz bilan.',
    start: 'Boshla', next: 'Keyingisi', skip: "O'tkazib yuborish",
    nav_home: 'Bosh sahifa', nav_catalog: 'Menyu', nav_cart: 'Savatcha', nav_profile: 'Profil', mainMenu: 'Asosiy menyu',
    guest: 'Mehmon', morning: 'Xayrli tong', day: 'Xayrli kun', evening: 'Xayrli kech',
    greetingSub: 'Bugun qaysi honimni tatib ko\'ramiz?',
    search: 'Taom qidirish...',
    heroTag: "Uy ta'mi, mehr bilan", heroTitle: 'Issiqqina honim buyurtma qiling', heroBtn: 'Yangi buyurtma berish',
    popular: 'Ommabop', all: 'Barchasi', reviews: 'Mijozlar fikri',
    statClients: 'mijoz', statMinutes: 'daqiqa', statRating: 'reyting', heroBtnShort: 'Menyu',
    catalogTitle: 'Menyu', catalogSub: 'Sevimli honimingizni tanlang', allCats: 'Barchasi', nothing: 'Hech narsa topilmadi',
    added: "Savatchaga qo'shildi", ingredients: 'Tarkibi', quantity: 'Soni', addToCart: "Savatchaga qo'shish — {price}",
    noReviews: "Hali izoh yo'q", close: 'Yopish',
    cartTitle: 'Savatcha', cartEmpty: "Savatchangiz hozircha bo'sh", cartEmptySub: "Menyudan taom tanlang va savatchaga qo'shing", toCatalog: "Menyuga o'tish",
    extraUpsell: "Bunga qo'shimcha ravishda <b>Qatiq</b>ni atigi <b>{price}</b>ga qo'shasizmi?",
    delivery: 'Yetkazib berish', name: 'Ismingiz', phone: 'Telefon: +998 90 123 45 67', sharePhone: 'Ulashish',
    address: "Manzil: ko'cha, uy, xonadon", myLocation: 'Joriy lokatsiyamni yuborish', locationOk: 'Lokatsiya olindi', locating: 'Aniqlanmoqda...',
    locationDenied: 'Lokatsiyaga ruxsat berilmadi. Manzilni yozing.', comment: 'Izoh (ixtiyoriy)',
    payMethod: "To'lov usuli", cash: 'Naqd', cashSub: 'Kuryerga', card: 'Karta', cardSub: "O'tkazma + chek",
    items: 'Mahsulotlar', extra: 'Qatiq', deliveryFee: 'Yetkazib berish', free: 'Bepul', total: 'Jami',
    confirm: 'Buyurtmani tasdiqlash — {price}', sending: 'Yuborilmoqda...',
    errName: 'Ismingizni kiriting', errPhone: "Telefon raqamini to'g'ri kiriting", errLocation: 'Manzilni kiriting yoki lokatsiyani yuboring',
    openInTg: 'Buyurtma berish uchun ilovani Telegram ichida oching.',
    successTitle: 'Buyurtma qabul qilindi!', successText: "Buyurtma #{id}. Kuryerimiz tez orada bog'lanadi", toHome: 'Bosh sahifaga',
    payNow: 'Buyurtma #{id}. Endi karta orqali to\'lang va chekni yuboring', payLater: "Keyinroq to'layman",
    payCard: "To'lov kartasi", orderN: 'Buyurtma #{id}', cardSoon: "Operator karta ma'lumotlarini yuboradi",
    payAmount: "To'lov summasi", copied: 'Nusxa olindi',
    step1: 'Karta raqamidan nusxa oling (ustiga bosing)', step2: "Bank ilovangizda (Click, Payme, Uzum...) <b>{price}</b> o'tkazing", step3: 'Chek rasmini (skrinshot) pastdagi tugma orqali yuboring',
    uploadReceipt: 'Chekni yuborish', receiptSent: 'Chek yuborildi — tekshirilmoqda', receiptToast: "Chek yuborildi! Tez orada tasdiqlaymiz", payByCardTitle: "Karta orqali to'lov",
    profile: 'Profil', myOrders: 'Mening buyurtmalarim', noOrders: 'Hali buyurtma bermagansiz', firstOrder: 'Birinchi buyurtma',
    status_KUTILMOQDA: 'Kutilmoqda', status_TAYYORLANMOQDA: 'Tayyorlanmoqda', status_YOLDA: "Yo'lda", status_YETKAZILDI: 'Yetkazildi', status_BEKOR_QILINDI: 'Bekor qilindi',
    reorder: 'Yana shundan buyurtma qilish', payAndUpload: "Karta orqali to'lash va chek yuborish", leaveReview: 'Izoh qoldirish', myReview: 'Mening izohim',
    unavailable: "Bu taomlar hozir menyuda yo'q",
    reviewTitle: 'Izoh qoldirish', rate1: 'Yomon', rate2: "O'rtacha", rate3: 'Yaxshi', rate4: 'Juda yaxshi', rate5: 'Ajoyib!',
    yourOpinion: 'Fikringiz', opinionPh: 'Taom qanday edi? Tavsiya qilasizmi?', writeOpinion: 'Fikringizni yozing', sendReview: 'Yuborish', reviewThanks: 'Rahmat! Izohingiz saqlandi', stars: '{n} yulduz',
    language: 'Til', contacts: "Bog'lanish", aboutUs: 'Biz haqimizda', madeBy: 'Bot usmoai tomonidan yasaldi',
    noInternet: "Internet aloqasi yo'q", serverError: "Server bilan bog'lanib bo'lmadi", connError: "Ulanishda xatolik", retry: 'Qayta urinish',
  },
  ru: {
    v_piece: '1 шт', v_box: 'В одноразовой посуде', v_tray: 'На лягане', pcs: '{n} шт', perPiece: '1 шт — {price}',
    chooseVariant: 'Как заказать?', deliveryTime: 'Время доставки', day0: 'Сегодня', day1: 'Завтра', day2: 'Послезавтра',
    madeToOrder: 'Наши ханумы готовятся под заказ. Пожалуйста, заказывайте минимум за 2 часа.',
    errDelivery: 'Выберите время доставки', noSlots: 'Свободного времени пока нет', statKinds: 'вида ханума', statLead: 'заказ заранее', statLeadVal: '2 часа', slogan: 'Домашний вкус, с любовью', madeWithLove: 'Приготовлено с любовью',
    extraOffer: 'Добавить к заказу <b>{name}</b> всего за <b>{price}</b>?',
    ob1Title: 'Проголодались?', ob1Text: 'Мы быстро доставим горячий ханум.',
    ob2Title: 'Как это работает?', ob2Text: 'Выберите, закажите и наслаждайтесь.',
    ob3Title: '10 000+ человек', ob3Text: 'уже с нами.',
    start: 'Начать', next: 'Далее', skip: 'Пропустить',
    nav_home: 'Главная', nav_catalog: 'Меню', nav_cart: 'Корзина', nav_profile: 'Профиль', mainMenu: 'Главное меню',
    guest: 'Гость', morning: 'Доброе утро', day: 'Добрый день', evening: 'Добрый вечер',
    greetingSub: 'Какой ханум попробуем сегодня?',
    search: 'Поиск блюда...',
    heroTag: 'Домашний вкус, с любовью', heroTitle: 'Закажите горячий ханум', heroBtn: 'Оформить заказ',
    popular: 'Популярное', all: 'Все', reviews: 'Отзывы клиентов',
    statClients: 'клиентов', statMinutes: 'минут', statRating: 'рейтинг',
    catalogTitle: 'Меню', catalogSub: 'Выберите любимый ханум', allCats: 'Все', nothing: 'Ничего не найдено',
    added: 'Добавлено в корзину', ingredients: 'Состав', quantity: 'Количество', addToCart: 'В корзину — {price}',
    noReviews: 'Отзывов пока нет', close: 'Закрыть',
    cartTitle: 'Корзина', cartEmpty: 'Корзина пока пуста', cartEmptySub: 'Выберите блюдо в меню и добавьте в корзину', toCatalog: 'В меню',
    extraUpsell: 'Добавить к заказу <b>Катык</b> всего за <b>{price}</b>?',
    delivery: 'Доставка', name: 'Ваше имя', phone: 'Телефон: +998 90 123 45 67', sharePhone: 'Поделиться',
    address: 'Адрес: улица, дом, квартира', myLocation: 'Отправить мою геолокацию', locationOk: 'Геолокация получена', locating: 'Определяем...',
    locationDenied: 'Нет доступа к геолокации. Укажите адрес.', comment: 'Комментарий (необязательно)',
    payMethod: 'Способ оплаты', cash: 'Наличные', cashSub: 'Курьеру', card: 'Карта', cardSub: 'Перевод + чек',
    items: 'Товары', extra: 'Катык', deliveryFee: 'Доставка', free: 'Бесплатно', total: 'Итого',
    confirm: 'Подтвердить заказ — {price}', sending: 'Отправка...',
    errName: 'Введите ваше имя', errPhone: 'Введите корректный номер телефона', errLocation: 'Укажите адрес или отправьте геолокацию',
    openInTg: 'Чтобы оформить заказ, откройте приложение в Telegram.',
    successTitle: 'Заказ принят!', successText: 'Заказ #{id}. Наш курьер скоро свяжется с вами', toHome: 'На главную',
    payNow: 'Заказ #{id}. Теперь оплатите картой и отправьте чек', payLater: 'Оплачу позже',
    payCard: 'Карта для оплаты', orderN: 'Заказ #{id}', cardSoon: 'Оператор отправит реквизиты карты',
    payAmount: 'Сумма к оплате', copied: 'Скопировано',
    step1: 'Скопируйте номер карты (нажмите на него)', step2: 'В банковском приложении (Click, Payme, Uzum...) переведите <b>{price}</b>', step3: 'Отправьте фото чека (скриншот) кнопкой ниже',
    uploadReceipt: 'Отправить чек', receiptSent: 'Чек отправлен — проверяется', receiptToast: 'Чек отправлен! Скоро подтвердим', payByCardTitle: 'Оплата картой',
    profile: 'Профиль', myOrders: 'Мои заказы', noOrders: 'Вы ещё не делали заказов', firstOrder: 'Первый заказ',
    status_KUTILMOQDA: 'Ожидает', status_TAYYORLANMOQDA: 'Готовится', status_YOLDA: 'В пути', status_YETKAZILDI: 'Доставлен', status_BEKOR_QILINDI: 'Отменён',
    reorder: 'Заказать снова', payAndUpload: 'Оплатить картой и отправить чек', leaveReview: 'Оставить отзыв', myReview: 'Мой отзыв',
    unavailable: 'Этих блюд сейчас нет в меню',
    reviewTitle: 'Оставить отзыв', rate1: 'Плохо', rate2: 'Средне', rate3: 'Хорошо', rate4: 'Очень хорошо', rate5: 'Отлично!',
    yourOpinion: 'Ваш отзыв', opinionPh: 'Как вам блюдо? Порекомендуете?', writeOpinion: 'Напишите ваш отзыв', sendReview: 'Отправить', reviewThanks: 'Спасибо! Отзыв сохранён', stars: '{n} звёзд',
    language: 'Язык', contacts: 'Контакты', aboutUs: 'О нас', madeBy: 'Бот создан usmoai',
    noInternet: 'Нет подключения к интернету', serverError: 'Не удалось связаться с сервером', connError: 'Ошибка подключения', retry: 'Повторить',
  },
  en: {
    v_piece: '1 piece', v_box: 'In a disposable box', v_tray: 'On a lagan platter', pcs: '{n} pcs', perPiece: '1 piece — {price}',
    chooseVariant: 'How would you like it?', deliveryTime: 'Delivery time', day0: 'Today', day1: 'Tomorrow', day2: 'Day after',
    madeToOrder: 'Our khanum is made to order. Please order at least 2 hours ahead.',
    errDelivery: 'Please choose a delivery time', noSlots: 'No free time slots yet', statKinds: 'kinds of khanum', statLead: 'order ahead', statLeadVal: '2 hours', slogan: 'Home taste, made with love', madeWithLove: 'Made with love',
    extraOffer: 'Add <b>{name}</b> to your order for just <b>{price}</b>?',
    ob1Title: 'Feeling hungry?', ob1Text: 'We deliver hot khanum fast.',
    ob2Title: 'How does it work?', ob2Text: 'Choose, order and enjoy.',
    ob3Title: '10,000+ people', ob3Text: 'are already with us.',
    start: 'Start', next: 'Next', skip: 'Skip',
    nav_home: 'Home', nav_catalog: 'Menu', nav_cart: 'Cart', nav_profile: 'Profile', mainMenu: 'Main menu',
    guest: 'Guest', morning: 'Good morning', day: 'Good afternoon', evening: 'Good evening',
    greetingSub: 'Which khanum shall we try today?',
    search: 'Search dishes...',
    heroTag: 'Home taste, made with love', heroTitle: 'Order hot khanum', heroBtn: 'Place a new order',
    popular: 'Popular', all: 'All', reviews: 'Customer reviews',
    statClients: 'customers', statMinutes: 'minutes', statRating: 'rating',
    catalogTitle: 'Menu', catalogSub: 'Choose your favourite khanum', allCats: 'All', nothing: 'Nothing found',
    added: 'Added to cart', ingredients: 'Ingredients', quantity: 'Quantity', addToCart: 'Add to cart — {price}',
    noReviews: 'No reviews yet', close: 'Close',
    cartTitle: 'Cart', cartEmpty: 'Your cart is empty', cartEmptySub: 'Pick a dish in the menu and add it to your cart', toCatalog: 'Go to menu',
    extraUpsell: 'Add <b>Qatiq</b> (yogurt sauce) to your order for just <b>{price}</b>?',
    delivery: 'Delivery', name: 'Your name', phone: 'Phone: +998 90 123 45 67', sharePhone: 'Share',
    address: 'Address: street, building, flat', myLocation: 'Send my current location', locationOk: 'Location received', locating: 'Locating...',
    locationDenied: 'Location access denied. Please type your address.', comment: 'Comment (optional)',
    payMethod: 'Payment method', cash: 'Cash', cashSub: 'To courier', card: 'Card', cardSub: 'Transfer + receipt',
    items: 'Items', extra: 'Qatiq', deliveryFee: 'Delivery', free: 'Free', total: 'Total',
    confirm: 'Confirm order — {price}', sending: 'Sending...',
    errName: 'Please enter your name', errPhone: 'Please enter a valid phone number', errLocation: 'Enter your address or share your location',
    openInTg: 'Please open the app in Telegram to place an order.',
    successTitle: 'Order received!', successText: 'Order #{id}. Our courier will contact you shortly', toHome: 'Back to home',
    payNow: 'Order #{id}. Now pay by card and send the receipt', payLater: "I'll pay later",
    payCard: 'Payment card', orderN: 'Order #{id}', cardSoon: 'Our operator will send the card details',
    payAmount: 'Amount to pay', copied: 'Copied',
    step1: 'Copy the card number (tap it)', step2: 'In your banking app (Click, Payme, Uzum...) transfer <b>{price}</b>', step3: 'Send the receipt (screenshot) with the button below',
    uploadReceipt: 'Send receipt', receiptSent: 'Receipt sent — being checked', receiptToast: "Receipt sent! We'll confirm shortly", payByCardTitle: 'Pay by card',
    profile: 'Profile', myOrders: 'My orders', noOrders: "You haven't ordered yet", firstOrder: 'First order',
    status_KUTILMOQDA: 'Pending', status_TAYYORLANMOQDA: 'Cooking', status_YOLDA: 'On the way', status_YETKAZILDI: 'Delivered', status_BEKOR_QILINDI: 'Cancelled',
    reorder: 'Order this again', payAndUpload: 'Pay by card and send receipt', leaveReview: 'Leave a review', myReview: 'My review',
    unavailable: 'These dishes are not on the menu right now',
    reviewTitle: 'Leave a review', rate1: 'Poor', rate2: 'Fair', rate3: 'Good', rate4: 'Very good', rate5: 'Excellent!',
    yourOpinion: 'Your review', opinionPh: 'How was the dish? Would you recommend it?', writeOpinion: 'Please write your review', sendReview: 'Send', reviewThanks: 'Thank you! Your review has been saved', stars: '{n} stars',
    language: 'Language', contacts: 'Contacts', aboutUs: 'About us', madeBy: 'Bot made by usmoai',
    noInternet: 'No internet connection', serverError: 'Could not reach the server', connError: 'Connection error', retry: 'Retry',
  },
};

export function translate(lang, key, params) {
  const str = DICT[lang]?.[key] ?? DICT.uz[key] ?? key;
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? params[k] : m));
}
