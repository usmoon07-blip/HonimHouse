const { Bot } = require('grammy');
const config = require('../config/default');

let bot = null;

if (config.bot.token) {
  bot = new Bot(config.bot.token);
  bot.catch((err) => console.error('Bot xatosi:', err.error?.message || err.message));
  // Webhook rejimida xato 500 qaytarsa Telegram o'sha xabarni qayta-qayta yuboradi.
  // Shuning uchun har qanday xato shu yerda ushlanadi va Telegram'ga 200 qaytadi.
  bot.use(async (ctx, next) => {
    try {
      await next();
    } catch (e) {
      console.error('Bot xatosi (update ' + ctx.update?.update_id + '):', e?.description || e?.message || e);
    }
  });
} else {
  console.warn('BOT_TOKEN topilmadi — bot ishga tushmaydi (API va Admin Panel ishlayveradi).');
}

module.exports = { bot };
