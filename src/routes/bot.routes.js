const config = require('../config/default');
const { botController } = require('../controllers/botController');
const { t } = require('../utils/i18n');

/** Bo'sh chatda («Boshlash» dan oldin) ko'rinadigan kutib olish matni (512 belgigacha) */
const DESCRIPTION = {
  uz: `${config.shop.name} — milliy taom honimni uyingizgacha yetkazib beramiz.\n\n`
    + "Kartoshkali, go'shtli, go'sht-kartoshkali va hasibli honim — 1 donadan laganigacha.\n"
    + 'Buyurtma asosida tayyorlanadi: kamida 2 soat oldin buyurtma bering.\n'
    + 'Bir necha bosishda buyurtma bering.\n'
    + 'Savollaringizga operator javob beradi.\n\n'
    + "«Boshlash» tugmasini bosing va sevimli honimingizni tanlang.",
  ru: `${config.shop.name} — доставим национальное блюдо ханум к вам домой.\n\n`
    + 'Картофельный, мясной, мясо-картофельный и с хасыпом — от 1 штуки до ляган.\n'
    + 'Готовим под заказ: заказывайте минимум за 2 часа.\n'
    + 'Заказ в несколько касаний.\n'
    + 'Оператор ответит на ваши вопросы.\n\n'
    + 'Нажмите «Старт» и выберите свой ханум.',
  en: `${config.shop.name} — we deliver the national dish khanum to your home.\n\n`
    + 'Potato, meat, meat-and-potato and hasib khanum — from 1 piece to a full platter.\n'
    + 'Made to order: please order at least 2 hours ahead.\n'
    + 'Order in just a few taps.\n'
    + 'Our operator will answer your questions.\n\n'
    + 'Tap «Start» and choose your khanum.',
};

/** Bot profilida ko'rinadigan qisqa tavsif (120 belgigacha) */
const SHORT_DESCRIPTION = {
  uz: `${config.shop.name} — milliy taom honimni tezkor yetkazib berish.`,
  ru: `${config.shop.name} — быстрая доставка национального блюда ханум.`,
  en: `${config.shop.name} — fast delivery of the national dish khanum.`,
};

const ALLOWED_UPDATES = ['message', 'callback_query'];

function registerBotRoutes(bot) {
  bot.command('start', botController.start);
  bot.command(['buyurtmalarim', 'orders'], botController.myOrders);
  bot.command(['yordam', 'help'], botController.help);
  bot.command(['telefon', 'phone'], botController.askPhone);
  bot.command(['til', 'lang', 'language'], botController.chooseLanguage);
  bot.command('menu', botController.fallback);
  bot.callbackQuery(/^lang:(uz|ru|en)$/, botController.setLanguage);
  bot.callbackQuery(/^ord:(KUTILMOQDA|TAYYORLANMOQDA|YOLDA|YETKAZILDI|BEKOR_QILINDI):(\d+)$/, botController.ownerOrderAction);
  bot.on('message:contact', botController.contact);
  bot.on(['message:photo', 'message:document'], botController.receiptPhoto);
  bot.on('message:text', botController.textMessage);
}

/** Bot menyusi: har bir til uchun buyruqlar, tavsiflar va "Menyu" tugmasi (Mini App) */
async function setupBotUi(bot) {
  const commands = (lang) => [
    { command: 'start', description: { uz: 'Bosh menyu', ru: 'Главное меню', en: 'Main menu' }[lang] },
    { command: 'buyurtmalarim', description: { uz: 'Mening buyurtmalarim', ru: 'Мои заказы', en: 'My orders' }[lang] },
    { command: 'telefon', description: { uz: 'Telefon raqamni yuborish', ru: 'Отправить номер', en: 'Send phone number' }[lang] },
    { command: 'til', description: { uz: "Tilni o'zgartirish", ru: 'Сменить язык', en: 'Change language' }[lang] },
    { command: 'yordam', description: { uz: "Bog'lanish", ru: 'Контакты', en: 'Contacts' }[lang] },
  ];
  await bot.api.setMyCommands(commands('uz'));
  await bot.api.setMyCommands(commands('ru'), { language_code: 'ru' });
  await bot.api.setMyCommands(commands('en'), { language_code: 'en' });

  for (const [lang, code] of [['uz', undefined], ['ru', 'ru'], ['en', 'en']]) {
    const extra = code ? { language_code: code } : {};
    await bot.api.setMyDescription(DESCRIPTION[lang], extra).catch((e) => console.warn('Tavsif saqlanmadi:', e.message));
    await bot.api.setMyShortDescription(SHORT_DESCRIPTION[lang], extra).catch(() => {});
  }

  if (config.webAppIsHttps) {
    await bot.api.setChatMenuButton({
      menu_button: { type: 'web_app', text: t('uz', 'menuButton'), web_app: { url: config.bot.webAppUrl } },
    });
    console.log(`Mini App tugmasi ulandi: ${config.bot.webAppUrl}`);
  } else {
    await bot.api.setChatMenuButton({ menu_button: { type: 'commands' } });
    console.warn("WEBAPP_URL bo'sh yoki https emas — Mini App tugmasi chiqmaydi.");
  }
  if (!config.bot.ownerId) console.warn("OWNER_ID bo'sh — yangi buyurtmalar botda egaga yuborilmaydi (Admin Panelda ko'rinadi).");
}

module.exports = { registerBotRoutes, setupBotUi, ALLOWED_UPDATES };
