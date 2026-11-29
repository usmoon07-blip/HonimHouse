const { InlineKeyboard, Keyboard } = require('grammy');
const bot = require('../core/bot');
const config = require('../config/default');
const User = require('../models/User');

const formatSum = (n) => `${Number(n).toLocaleString('ru-RU').replace(/,/g, ' ')} so'm`;

function menuKeyboard() {
  if (!config.webAppUrl.startsWith('https://')) return undefined;
  return new InlineKeyboard().webApp('🍕 Menyuni ochish', config.webAppUrl);
}

const botController = {
  async start(ctx) {
    const user = await User.upsertFromTelegram(ctx.from);
    const name = ctx.from.first_name || 'do\'st';

    await ctx.reply(
      `Assalomu alaykum, ${name}! 👋\n\n` +
        `🍕 <b>Honim Pizza</b>ga xush kelibsiz!\n` +
        `Issiqqina pizzalarni bir necha bosishda buyurtma qiling.`,
      { parse_mode: 'HTML', reply_markup: menuKeyboard() }
    );

    if (!user.phone) {
      await ctx.reply('📞 Kuryer siz bilan bog\'lanishi uchun telefon raqamingizni yuboring:', {
        reply_markup: new Keyboard().requestContact('📱 Raqamni yuborish').resized().oneTime(),
      });
    }

    if (!menuKeyboard()) {
      await ctx.reply('ℹ️ Mini App hali ulanmagan. .env faylida WEBAPP_URL ni ngrok manzili bilan to\'ldiring.');
    }
  },

  async contact(ctx) {
    const contact = ctx.message.contact;
    if (contact.user_id && contact.user_id !== ctx.from.id) {
      return ctx.reply('Iltimos, o\'zingizning raqamingizni yuboring.');
    }
    await User.upsertFromTelegram(ctx.from);
    const phone = contact.phone_number.startsWith('+') ? contact.phone_number : `+${contact.phone_number}`;
    await User.updatePhone(ctx.from.id, phone);
    await ctx.reply('✅ Rahmat! Raqamingiz saqlandi.', { reply_markup: { remove_keyboard: true } });
    if (menuKeyboard()) {
      await ctx.reply('Endi menyudan pizzangizni tanlang 👇', { reply_markup: menuKeyboard() });
    }
  },

  async menu(ctx) {
    if (!menuKeyboard()) return ctx.reply('Mini App hali ulanmagan.');
    await ctx.reply('Menyuni ochish uchun tugmani bosing 👇', { reply_markup: menuKeyboard() });
  },

  async fallback(ctx) {
    await ctx.reply('Buyurtma berish uchun menyuni oching 🍕', { reply_markup: menuKeyboard() });
  },

  async notifyOrderAccepted(user, order) {
    const lines = order.items.map((i) => `• ${i.name} × ${i.quantity} — ${formatSum(i.price * i.quantity)}`);
    const text =
      `Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 🍕\n\n` +
      `🧾 <b>Buyurtma #${order.id}</b>\n${lines.join('\n')}\n\n` +
      `💰 <b>Jami: ${formatSum(order.total)}</b>\n📍 ${order.location}`;
    try {
      await bot.api.sendMessage(user.telegramId, text, { parse_mode: 'HTML' });
    } catch (err) {
      console.error('Xabar yuborilmadi:', err.message);
    }
  },

  async setupMenuButton() {
    try {
      await bot.api.setMyCommands([
        { command: 'start', description: 'Botni ishga tushirish' },
        { command: 'menu', description: 'Menyuni ochish' },
      ]);
      if (config.webAppUrl.startsWith('https://')) {
        await bot.api.setChatMenuButton({
          menu_button: { type: 'web_app', text: '🍕 Menyu', web_app: { url: config.webAppUrl } },
        });
        console.log(`📱 Mini App tugmasi ulandi: ${config.webAppUrl}`);
      } else {
        console.log('⚠️  WEBAPP_URL bo\'sh yoki https emas — Mini App tugmasi ulanmadi');
      }
    } catch (err) {
      console.error('Menu tugmasini o\'rnatib bo\'lmadi:', err.message);
    }
  },
};

module.exports = botController;
