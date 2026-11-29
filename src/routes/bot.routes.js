const config = require('../config/default');
const { botController } = require('../controllers/botController');
const { t } = require('../utils/i18n');

/** Bo'sh chatda («Boshlash» dan oldin) ko'rinadigan kutib olish matni (512 belgigacha) */
const DESCRIPTION = {
  uz: "Assalomu alaykum! 👋 Honim House'ga xush kelibsiz! 🏡\n\n"
    + "🥟 Bu yerda uy ta'mida, mehr bilan tayyorlangan honim va mantilarni bir necha bosishda buyurtma qilasiz.\n\n"
    + "🛵 Issiqqina holda eshigingizgacha yetkazamiz\n"
    + "⏰ Buyurtmani kamida 2 soat oldin bering\n"
    + "💬 Savollaringizga shu yerning o'zida javob beramiz\n\n"
    + "👇 «Boshlash» tugmasini bosing — dasturxoningizga uy ta'mini olib kelamiz! 💜",
  ru: 'Здравствуйте! 👋 Добро пожаловать в Honim House! 🏡\n\n'
    + '🥟 Здесь вы в пару касаний закажете ханум и манты — домашний вкус, приготовленный с любовью.\n\n'
    + '🛵 Доставим горячими прямо к двери\n'
    + '⏰ Оформляйте заказ минимум за 2 часа\n'
    + '💬 Ответим на ваши вопросы прямо здесь\n\n'
    + '👇 Нажмите «Старт» — принесём домашний вкус на ваш стол! 💜',
  en: 'Hello! 👋 Welcome to Honim House! 🏡\n\n'
    + '🥟 Order khanum and manti — homemade taste, made with love — in just a few taps.\n\n'
    + '🛵 Delivered hot right to your door\n'
    + '⏰ Please order at least 2 hours ahead\n'
    + '💬 We answer your questions right here\n\n'
    + '👇 Tap «Start» — we will bring homemade taste to your table! 💜',
};

/** Bot profilida ko'rinadigan qisqa tavsif (120 belgigacha) */
const SHORT_DESCRIPTION = {
  uz: "🥟 Honim House — uy ta'mi, mehr bilan! 🏡 Honim va mantini uyingizgacha yetkazamiz.",
  ru: '🥟 Honim House — домашний вкус, с любовью! 🏡 Доставим ханум и манты к вам домой.',
  en: '🥟 Honim House — homemade taste, made with love! 🏡 Khanum and manti delivered home.',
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
  bot.callbackQuery(/^yx:(\d+)$/, botController.ownerYandex);
  bot.on('message:contact', botController.contact);
  bot.on('message:location', botController.location);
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
