/* Bot va API matnlari: o'zbek, rus, ingliz */
const LANGS = ['uz', 'ru', 'en'];

/** Telegram language_code → uz | ru | en */
function normalizeLang(code) {
  const c = String(code || '').toLowerCase().slice(0, 2);
  if (['ru', 'uk', 'be', 'kk'].includes(c)) return 'ru';
  if (c === 'en') return 'en';
  return 'uz';
}

/** Tarjima maydoni: loc(product, 'name', 'ru') → product.nameRu || product.name */
function loc(obj, field, lang) {
  if (!obj) return '';
  if (lang === 'ru' && obj[`${field}Ru`] && obj[`${field}Ru`].length) return obj[`${field}Ru`];
  if (lang === 'en' && obj[`${field}En`] && obj[`${field}En`].length) return obj[`${field}En`];
  return obj[field];
}

const T = {
  uz: {
    langChosen: "✅ O'zbek tili tanlandi.\n\nPizza tanlash va buyurtma berish uchun «Menyu» tugmasini bosing 👇\n\nSavollaringiz bo'lsa, shu yerga yozib qoldiring 💬",
    langSaved: "Til o'zgartirildi: O'zbekcha",
    chooseLang: 'Tilni tanlang / Выберите язык / Choose language:',
    supportSent: '✅ Xabaringiz qabul qilindi! Tez orada javob beramiz.',
    supportReply: '💬 <b>{shop}</b> javobi:',
    openApp: '🍕 Menyu',
    menuButton: 'Menyu',
    appNotReady: "ℹ️ Mini App hali ulanmagan. .env faylida WEBAPP_URL ni ngrok manzili bilan to'ldiring.",
    noOrders: "Siz hali buyurtma bermagansiz. Menyuni ochib, birinchi pizzangizni tanlang 🍕",
    order: 'Buyurtma',
    total: 'Jami',
    address: 'Manzil',
    payment: "To'lov",
    pay_cash: 'Naqd (kuryerga)',
    pay_card: "Karta orqali o'tkazma",
    status_KUTILMOQDA: '⏳ Kutilmoqda',
    status_TAYYORLANMOQDA: '👨‍🍳 Tayyorlanmoqda',
    status_YOLDA: "🛵 Yo'lda",
    status_YETKAZILDI: '✅ Yetkazildi',
    status_BEKOR_QILINDI: '❌ Bekor qilindi',
    contacts: "📞 Bog'lanish:",
    phone: 'Telefon',
    helpCommands: "/start — Bosh menyu\n/buyurtmalarim — Mening buyurtmalarim\n/telefon — Raqamni yuborish\n/til — Tilni o'zgartirish",
    askPhone: "📞 Kuryer siz bilan bog'lanishi uchun telefon raqamingizni yuboring:",
    sendPhone: '📱 Raqamni yuborish',
    phoneSaved: '✅ Rahmat! Raqamingiz saqlandi.',
    ownPhoneOnly: "Iltimos, o'zingizning raqamingizni yuboring.",
    orderAccepted: "Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 🍕",
    payByCard: "💳 To'lov — karta orqali:",
    amount: 'Summa',
    sendReceipt: "To'lagach, <b>chek rasmini (skrinshot) shu chatga yuboring</b>.",
    receiptAlready: "🧾 Chekingiz qabul qilindi. To'lov tekshirilgach, buyurtmangiz tayyorlanadi.",
    cardLater: "Operatorimiz karta ma'lumotlarini yuboradi.",
    receiptReceived: "🧾 #{id}-buyurtma uchun chekingiz qabul qilindi! To'lov tekshirilgach, pizzangizni tayyorlashni boshlaymiz.",
    noPendingOrder: "Sizda chek kutilayotgan buyurtma yo'q. Savolingiz bo'lsa, matn bilan yozing.",
    photoTooBig: 'Rasm juda katta. Iltimos, skrinshot yuboring.',
    statusChanged_TAYYORLANMOQDA: "👨‍🍳 #{id}-buyurtmangiz tayyorlanmoqda! Pishiryapmiz, biroz sabr qiling.",
    statusChanged_YOLDA: "🛵 #{id}-buyurtmangiz yo'lda! Kuryer tez orada yetib boradi.",
    statusChanged_YETKAZILDI: "✅ #{id}-buyurtma yetkazildi. Yoqimli ishtaha! 🍕\n\nPizza yoqdimi? Mini App'da izoh qoldiring ⭐",
    statusChanged_BEKOR_QILINDI: "❌ #{id}-buyurtma bekor qilindi. Savollar bo'lsa, shu yerga yozing.",
    statusChanged_KUTILMOQDA: '⏳ #{id}-buyurtma qayta kutilmoqda holatiga qaytarildi.',
  },
  ru: {
    langChosen: '✅ Выбран русский язык.\n\nЧтобы выбрать пиццу и оформить заказ, нажмите «Меню» 👇\n\nЕсли есть вопросы — напишите их сюда 💬',
    langSaved: 'Язык изменён: Русский',
    chooseLang: 'Tilni tanlang / Выберите язык / Choose language:',
    supportSent: '✅ Ваше сообщение получено! Мы скоро ответим.',
    supportReply: '💬 Ответ <b>{shop}</b>:',
    openApp: '🍕 Меню',
    menuButton: 'Меню',
    appNotReady: 'ℹ️ Mini App ещё не подключён.',
    noOrders: 'Вы ещё не делали заказов. Откройте меню и выберите первую пиццу 🍕',
    order: 'Заказ',
    total: 'Итого',
    address: 'Адрес',
    payment: 'Оплата',
    pay_cash: 'Наличными курьеру',
    pay_card: 'Перевод на карту',
    status_KUTILMOQDA: '⏳ Ожидает',
    status_TAYYORLANMOQDA: '👨‍🍳 Готовится',
    status_YOLDA: '🛵 В пути',
    status_YETKAZILDI: '✅ Доставлен',
    status_BEKOR_QILINDI: '❌ Отменён',
    contacts: '📞 Контакты:',
    phone: 'Телефон',
    helpCommands: '/start — Главное меню\n/buyurtmalarim — Мои заказы\n/telefon — Отправить номер\n/til — Сменить язык',
    askPhone: '📞 Отправьте номер телефона, чтобы курьер мог с вами связаться:',
    sendPhone: '📱 Отправить номер',
    phoneSaved: '✅ Спасибо! Номер сохранён.',
    ownPhoneOnly: 'Пожалуйста, отправьте свой номер.',
    orderAccepted: 'Ваш заказ успешно принят! Наш курьер скоро свяжется с вами 🍕',
    payByCard: '💳 Оплата — картой:',
    amount: 'Сумма',
    sendReceipt: 'После оплаты <b>отправьте фото чека (скриншот) в этот чат</b>.',
    receiptAlready: '🧾 Чек получен. После проверки оплаты мы начнём готовить заказ.',
    cardLater: 'Оператор отправит вам реквизиты карты.',
    receiptReceived: '🧾 Чек по заказу #{id} получен! После проверки оплаты начнём готовить вашу пиццу.',
    noPendingOrder: 'У вас нет заказов, ожидающих чек. Если есть вопрос — напишите текстом.',
    photoTooBig: 'Изображение слишком большое. Пожалуйста, отправьте скриншот.',
    statusChanged_TAYYORLANMOQDA: '👨‍🍳 Заказ #{id} готовится! Уже печём, немного терпения.',
    statusChanged_YOLDA: '🛵 Заказ #{id} в пути! Курьер скоро будет у вас.',
    statusChanged_YETKAZILDI: '✅ Заказ #{id} доставлен. Приятного аппетита! 🍕\n\nПонравилась пицца? Оставьте отзыв в Mini App ⭐',
    statusChanged_BEKOR_QILINDI: '❌ Заказ #{id} отменён. Если есть вопросы — напишите сюда.',
    statusChanged_KUTILMOQDA: '⏳ Заказ #{id} снова в ожидании.',
  },
  en: {
    langChosen: '✅ English selected.\n\nTo choose a pizza and place an order, tap «Menu» 👇\n\nIf you have questions, write them here 💬',
    langSaved: 'Language changed: English',
    chooseLang: 'Tilni tanlang / Выберите язык / Choose language:',
    supportSent: "✅ We've received your message! We'll reply soon.",
    supportReply: '💬 Reply from <b>{shop}</b>:',
    openApp: '🍕 Menu',
    menuButton: 'Menu',
    appNotReady: 'ℹ️ The Mini App is not connected yet.',
    noOrders: "You haven't ordered yet. Open the menu and pick your first pizza 🍕",
    order: 'Order',
    total: 'Total',
    address: 'Address',
    payment: 'Payment',
    pay_cash: 'Cash to courier',
    pay_card: 'Card transfer',
    status_KUTILMOQDA: '⏳ Pending',
    status_TAYYORLANMOQDA: '👨‍🍳 Cooking',
    status_YOLDA: '🛵 On the way',
    status_YETKAZILDI: '✅ Delivered',
    status_BEKOR_QILINDI: '❌ Cancelled',
    contacts: '📞 Contacts:',
    phone: 'Phone',
    helpCommands: '/start — Main menu\n/buyurtmalarim — My orders\n/telefon — Send phone number\n/til — Change language',
    askPhone: '📞 Please send your phone number so the courier can reach you:',
    sendPhone: '📱 Send number',
    phoneSaved: '✅ Thank you! Your number has been saved.',
    ownPhoneOnly: 'Please send your own number.',
    orderAccepted: 'Your order has been received! Our courier will contact you shortly 🍕',
    payByCard: '💳 Payment — by card:',
    amount: 'Amount',
    sendReceipt: 'After paying, <b>send a photo of the receipt (screenshot) to this chat</b>.',
    receiptAlready: '🧾 Receipt received. Once the payment is verified, we will start cooking.',
    cardLater: 'Our operator will send you the card details.',
    receiptReceived: '🧾 Receipt for order #{id} received! Once the payment is verified, we will start cooking your pizza.',
    noPendingOrder: 'You have no orders awaiting a receipt. If you have a question, write it as text.',
    photoTooBig: 'The image is too large. Please send a screenshot.',
    statusChanged_TAYYORLANMOQDA: '👨‍🍳 Order #{id} is being cooked! Just a little patience.',
    statusChanged_YOLDA: '🛵 Order #{id} is on the way! The courier will arrive soon.',
    statusChanged_YETKAZILDI: '✅ Order #{id} delivered. Enjoy your meal! 🍕\n\nDid you like it? Leave a review in the Mini App ⭐',
    statusChanged_BEKOR_QILINDI: '❌ Order #{id} has been cancelled. If you have questions, write here.',
    statusChanged_KUTILMOQDA: '⏳ Order #{id} is pending again.',
  },
};

const ERR = {
  uz: {
    'err.phone': "Telefon raqam noto'g'ri",
    'err.name': 'Ismingizni kiriting',
    'err.location': 'Manzilni kiriting yoki lokatsiyani yuboring',
    'err.cartEmpty': "Savatcha bo'sh",
    'err.productsGone': "Savatchadagi ba'zi pizzalar endi mavjud emas. Savatchani yangilang.",
    'err.reviewShort': 'Izoh juda qisqa',
    'err.reviewLong': 'Izoh juda uzun',
    'err.reviewNotDelivered': 'Izoh qoldirish uchun shu pizza sizga yetkazilgan bo\'lishi kerak',
    'err.invalid': "Ma'lumotlar noto'g'ri",
    'err.receiptMissing': 'Chek rasmini tanlang',
    'err.orderNotFound': 'Buyurtma topilmadi',
    'err.receiptNotNeeded': 'Bu buyurtma uchun chek kerak emas',
    'err.openInTelegram': 'Ilovani Telegram bot ichidan oching.',
  },
  ru: {
    'err.phone': 'Неверный номер телефона',
    'err.name': 'Введите ваше имя',
    'err.location': 'Укажите адрес или отправьте геолокацию',
    'err.cartEmpty': 'Корзина пуста',
    'err.productsGone': 'Некоторые пиццы из корзины больше недоступны. Обновите корзину.',
    'err.reviewShort': 'Отзыв слишком короткий',
    'err.reviewLong': 'Отзыв слишком длинный',
    'err.reviewNotDelivered': 'Оставить отзыв можно только после доставки этой пиццы',
    'err.invalid': 'Неверные данные',
    'err.receiptMissing': 'Выберите фото чека',
    'err.orderNotFound': 'Заказ не найден',
    'err.receiptNotNeeded': 'Для этого заказа чек не нужен',
    'err.openInTelegram': 'Откройте приложение через Telegram-бота.',
  },
  en: {
    'err.phone': 'Invalid phone number',
    'err.name': 'Please enter your name',
    'err.location': 'Enter your address or share your location',
    'err.cartEmpty': 'Your cart is empty',
    'err.productsGone': 'Some pizzas in your cart are no longer available. Please refresh your cart.',
    'err.reviewShort': 'The review is too short',
    'err.reviewLong': 'The review is too long',
    'err.reviewNotDelivered': 'You can review a pizza only after it has been delivered to you',
    'err.invalid': 'Invalid data',
    'err.receiptMissing': 'Please choose a receipt photo',
    'err.orderNotFound': 'Order not found',
    'err.receiptNotNeeded': 'This order does not need a receipt',
    'err.openInTelegram': 'Please open the app from the Telegram bot.',
  },
};

function fill(str, params = {}) {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? params[k] : m));
}

function t(lang, key, params) {
  const l = LANGS.includes(lang) ? lang : 'uz';
  const str = T[l][key] ?? ERR[l][key] ?? T.uz[key] ?? ERR.uz[key] ?? key;
  return fill(str, params);
}

module.exports = { LANGS, normalizeLang, loc, t };
