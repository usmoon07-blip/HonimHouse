const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const clean = (v) => String(v || '').trim();

const publicUrl = clean(process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL).replace(/\/+$/, '');
const serverless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

const config = {
  port: Number(process.env.PORT) || 4000,
  /** Serverning ommaviy manzili (Render o'zi RENDER_EXTERNAL_URL beradi). Bo'lsa — webhook, bo'lmasa — polling */
  publicUrl,
  /** Netlify Functions (serverless): server doimiy ishlamaydi, faqat so'rovda */
  serverless,
  miniappDist: path.resolve(__dirname, '../../miniapp/dist'),
  adminDist: path.resolve(__dirname, '../../admin/dist'),
  databaseUrl: clean(process.env.DATABASE_URL),

  bot: {
    token: clean(process.env.BOT_TOKEN),
    /** Bot egasi (Telegram user ID): yangi buyurtmalar, cheklar va savollar shu odamga keladi */
    ownerId: clean(process.env.OWNER_ID) || '8823567005',
    /** Mini App manzili: WEBAPP_URL yoki serverning o'z manzili (Mini App shu serverda turadi) */
    webAppUrl: (clean(process.env.WEBAPP_URL) || publicUrl).replace(/\/+$/, ''),
  },

  admin: {
    password: process.env.ADMIN_PASSWORD || 'admin123',
    jwtSecret: clean(process.env.JWT_SECRET) || `honim-${clean(process.env.BOT_TOKEN).slice(-12)}-secret`,
    tokenTtl: '7d',
    maxLoginAttempts: 5,
    lockMinutes: 15,
  },

  shop: {
    name: process.env.SHOP_NAME || 'Honim House',
    phone: clean(process.env.SHOP_PHONE) || '+998946054424',
    telegram: (clean(process.env.SHOP_TELEGRAM) || 'xonim_house').replace(/^@/, ''),
    slogan: process.env.SHOP_SLOGAN || "Uy ta'mi, mehr bilan!",
    instagram: (clean(process.env.SHOP_INSTAGRAM) || 'honim_house').replace(/^@/, ''),
    address: clean(process.env.SHOP_ADDRESS),
    cardNumber: clean(process.env.CARD_NUMBER),
    cardHolder: clean(process.env.CARD_HOLDER),
  },

  /** Buyurtma kamida necha soat oldin berilishi kerak */
  leadHours: 2,
  initDataMaxAgeSec: 60 * 60 * 24,
};

if (!config.databaseUrl) {
  console.error('.env faylida DATABASE_URL topilmadi!');
  process.exit(1);
}

config.webAppIsHttps = config.bot.webAppUrl.startsWith('https://');

module.exports = config;
