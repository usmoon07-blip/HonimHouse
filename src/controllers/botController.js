const { InlineKeyboard, Keyboard, InputFile } = require('grammy');
const config = require('../config/default');
const { bot } = require('../core/bot');
const User = require('../models/User');
const Order = require('../models/Order');
const Setting = require('../models/Setting');
const Upload = require('../models/Upload');
const { money, escapeHtml } = require('../utils/format');
const { t, normalizeLang } = require('../utils/i18n');
const { variantLabel, formatDelivery } = require('../utils/menu');
const { yandexGoUrl, yandexMapsUrl, hasCoords } = require('../utils/maps');

const LANG_BUTTONS = [['uz', "🇺🇿 O'zbekcha"], ['ru', '🇷🇺 Русский'], ['en', '🇬🇧 English']];

const langOf = (user, from) => user?.language || normalizeLang(from?.language_code);
const isOwner = (id) => Boolean(config.bot.ownerId) && String(id) === config.bot.ownerId;

/** Buyurtma holatlari ketma-ketligi: egasiga keyingi qadam tugmalari */
const NEXT_STEPS = {
  KUTILMOQDA: [['Tayyorlash', 'TAYYORLANMOQDA'], ['Bekor qilish', 'BEKOR_QILINDI']],
  TAYYORLANMOQDA: [['Yandex Dostavka', 'YANDEX'], ["Yo'lga chiqdi", 'YOLDA'], ['Bekor qilish', 'BEKOR_QILINDI']],
  YOLDA: [['Yetkazildi', 'YETKAZILDI']],
  YETKAZILDI: [],
  BEKOR_QILINDI: [],
};

const STATUS_UZ = {
  KUTILMOQDA: 'Kutilmoqda',
  TAYYORLANMOQDA: 'Tayyorlanmoqda',
  YOLDA: "Yo'lda",
  YETKAZILDI: 'Yetkazildi',
  BEKOR_QILINDI: 'Bekor qilindi',
};

function ownerButtons(order, { yandexApi = false } = {}) {
  const kb = new InlineKeyboard();
  const go = yandexGoUrl(order);
  const map = yandexMapsUrl(order);
  if (go) kb.url('🚕 Yandex Go — dostavka', go);
  if (map) kb.url('🗺 Yandex Maps', map);
  if (go || map) kb.row();
  const steps = NEXT_STEPS[order.status] || [];
  steps.forEach(([label, status]) => {
    if (status === 'YANDEX') {
      if (yandexApi && !order.yandexClaimId && hasCoords(order)) kb.text('🚕 Yandex API orqali yuborish', `yx:${order.id}`).row();
    } else kb.text(label, `ord:${status}:${order.id}`);
  });
  return kb.inline_keyboard.flat().length ? kb : undefined;
}

/** Yandex API (token) sozlanganmi */
async function yandexApiEnabled() {
  const s = await Setting.getAll();
  return Boolean(s.yandexToken);
}

function appKeyboard(lang) {
  if (!config.webAppIsHttps) return undefined;
  return new InlineKeyboard().webApp(t(lang, 'openApp'), config.bot.webAppUrl);
}

function itemsText(items, lang = 'uz') {
  return (Array.isArray(items) ? items : [])
    .map((i) => {
      const v = variantLabel(i, lang);
      return `• ${escapeHtml(i.name)}${v ? ` — ${escapeHtml(v)}` : ''} × ${i.quantity} — <b>${money(i.price * i.quantity)}</b>`;
    })
    .join('\n');
}

function locationText(location) {
  return String(location || '')
    .split(' | ')
    .map((p) => (p.startsWith('http') ? `<a href="${escapeHtml(p)}">Xaritada ochish</a>` : escapeHtml(p)))
    .join('\n');
}

/** Foydalanuvchining shaxsiy menyu tugmasini uning tilida o'rnatadi */
async function setUserMenuButton(chatId, lang) {
  if (!bot || !config.webAppIsHttps) return;
  await bot.api.setChatMenuButton({
    chat_id: Number(chatId),
    menu_button: { type: 'web_app', text: t(lang, 'menuButton'), web_app: { url: config.bot.webAppUrl } },
  }).catch(() => {});
}

/** /start: uch tildagi kutib olish matni (bitta xabarda) va til tanlash */
function welcomeText(name) {
  const n = escapeHtml(name);
  const h = config.leadHours;
  return [
    `🇺🇿 <b>Assalomu alaykum, ${n}!</b> 👋`,
    '',
    `<b>Honim House</b>ga xush kelibsiz! 🥟 Mehr bilan tayyorlangan uy honimini buyurtma qilish uchun quyidagi «Open» tugmasini bosing.`,
    '',
    `⏰ Honimlarimiz buyurtma asosida tayyorlanadi — kamida ${h} soat oldin buyurtma bering.`,
    '',
    "Savollaringiz bo'lsa, shu yerga yozib qoldiring — albatta javob beramiz. 💬",
    '',
    '',
    `🇷🇺 <b>Здравствуйте, ${n}!</b> 👋`,
    '',
    'Добро пожаловать в <b>Honim House</b>! 🥟 Чтобы заказать домашний ханум, приготовленный с любовью, нажмите кнопку «Open» ниже.',
    '',
    `⏰ Наши ханумы готовятся под заказ — пожалуйста, заказывайте минимум за ${h} часа.`,
    '',
    'Если у вас есть вопросы, напишите их сюда — мы обязательно ответим. 💬',
    '',
    '',
    `🇬🇧 <b>Hello, ${n}!</b> 👋`,
    '',
    'Welcome to <b>Honim House</b>! 🥟 To order homemade khanum, made with love, tap the «Open» button below.',
    '',
    `⏰ Our khanum is made to order — please order at least ${h} hours ahead.`,
    '',
    "If you have any questions, write them here — we'll be sure to reply. 💬",
    '',
    '',
    "💜 <i>Honim House — uy ta'mi, mehr bilan!</i> 🏡",
    '',
    '🌐 <b>Tilni tanlang / Выберите язык / Choose language</b> 👇',
  ].join('\n');
}

function welcomeKeyboard() {
  const kb = new InlineKeyboard();
  if (config.webAppIsHttps) kb.webApp('Open', config.bot.webAppUrl).row();
  LANG_BUTTONS.forEach(([code, label]) => kb.text(label, `lang:${code}`));
  return kb;
}

/** Bot egasiga xabar (egasi botga kamida bir marta /start bosgan bo'lishi kerak) */
async function toOwner(text, extra = {}) {
  if (!bot || !config.bot.ownerId) return;
  await bot.api.sendMessage(config.bot.ownerId, text, { parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...extra })
    .catch((e) => console.warn('Egaga xabar yuborilmadi (egasi botga /start bosganmi?):', e.message));
}

function ownerOrderText(order, title) {
  const u = order.user || {};
  return [
    `<b>${title} #${order.id}</b>`,
    `Mijoz: ${escapeHtml(order.customerName)}${u.username ? ` (@${escapeHtml(u.username)})` : ''}`,
    `Telefon: ${escapeHtml(order.phone)}`,
    '',
    itemsText(order.items),
    '',
    `Jami: <b>${money(order.total)}</b>`,
    `To'lov: ${order.paymentMethod === 'card' ? "Karta orqali o'tkazma" : 'Naqd (kuryerga)'}`,
    `Yetkazish vaqti: <b>${formatDelivery(order.deliveryAt)}</b>`,
    `Manzil: ${locationText(order.location)}${hasCoords(order) ? '' : ' ⚠️ <i>lokatsiya yo\'q — mijozdan so\'raldi</i>'}`,
    [order.entrance && `podyezd ${escapeHtml(order.entrance)}`, order.floor && `qavat ${escapeHtml(order.floor)}`, order.apartment && `xonadon ${escapeHtml(order.apartment)}`, order.doorCode && `domofon ${escapeHtml(order.doorCode)}`].filter(Boolean).join(', '),
    order.yandexClaimId ? `Yandex Dostavka: ${escapeHtml(order.yandexStatus || 'yuborildi')}` : '',
    order.comment ? `Izoh: ${escapeHtml(order.comment)}` : '',
    '',
    `Holat: <b>${STATUS_UZ[order.status]}</b>`,
  ].filter((l) => l !== null && l !== undefined).join('\n').replace(/\n{3,}/g, '\n\n');
}

const botController = {
  async start(ctx) {
    const user = ctx.from ? await User.upsertFromTelegram(ctx.from) : null;
    const lang = langOf(user, ctx.from);
    await setUserMenuButton(ctx.chat.id, lang);
    await ctx.reply(welcomeText(ctx.from?.first_name || 'Mehmon'), { parse_mode: 'HTML', reply_markup: welcomeKeyboard() });
    if (user && !user.phone) {
      await ctx.reply(t(lang, 'askPhone'), {
        reply_markup: new Keyboard().requestContact(t(lang, 'sendPhone')).resized().oneTime(),
      });
    }
    if (!config.webAppIsHttps) await ctx.reply(t(lang, 'appNotReady'));
  },

  async chooseLanguage(ctx) {
    const kb = new InlineKeyboard();
    LANG_BUTTONS.forEach(([code, label]) => kb.text(label, `lang:${code}`));
    return ctx.reply(t('uz', 'chooseLang'), { reply_markup: kb });
  },

  async setLanguage(ctx) {
    const lang = ctx.match[1];
    const user = await User.upsertFromTelegram(ctx.from);
    await User.setLanguage(user.id, lang);
    await setUserMenuButton(ctx.chat.id, lang);
    await ctx.answerCallbackQuery({ text: t(lang, 'langSaved') });
    await ctx.reply(t(lang, 'langChosen'), { parse_mode: 'HTML', reply_markup: appKeyboard(lang) });
  },

  /** Mijoz yozgan savol egasiga yuboriladi; egasi shu xabarga «Reply» qilsa, javob mijozga boradi */
  async textMessage(ctx) {
    if (ctx.chat.type !== 'private') return undefined;
    const text = ctx.message.text || '';
    if (isOwner(ctx.from.id)) {
      const replied = ctx.message.reply_to_message;
      const m = (replied?.text || replied?.caption || '').match(/ID:\s*(\d+)/);
      if (!m) return botController.start(ctx);
      const target = await User.findByTelegramId(m[1]);
      const lang = langOf(target);
      try {
        await bot.api.sendMessage(m[1], `${t(lang, 'supportReply', { shop: escapeHtml(config.shop.name) })}\n\n${escapeHtml(text)}`, { parse_mode: 'HTML' });
        return ctx.reply('Javobingiz mijozga yuborildi.', { reply_parameters: { message_id: ctx.message.message_id } });
      } catch (e) {
        return ctx.reply(`Javob yuborilmadi: ${e.message}`);
      }
    }
    const user = await User.upsertFromTelegram(ctx.from);
    const lang = langOf(user, ctx.from);
    if (config.bot.ownerId) {
      const who = [user.name, user.username ? `@${user.username}` : '', user.phone || ''].filter(Boolean).join(' · ');
      await toOwner([
        '<b>Yangi savol</b>',
        `Kimdan: ${escapeHtml(who)}`,
        `ID: ${user.telegramId}`,
        '',
        escapeHtml(text),
        '',
        '<i>Javob berish uchun shu xabarga «Javob berish» (Reply) qiling.</i>',
      ].join('\n'));
    }
    return ctx.reply(t(lang, 'supportSent'), { reply_markup: appKeyboard(lang) });
  },

  async myOrders(ctx) {
    const user = ctx.from && (await User.findByTelegramId(ctx.from.id));
    const lang = langOf(user, ctx.from);
    const orders = user ? await Order.listByUser(user.id) : [];
    if (!orders.length) return ctx.reply(t(lang, 'noOrders'), { reply_markup: appKeyboard(lang) });
    const text = orders.slice(0, 5).map((o) => [
      `<b>${t(lang, 'order')} #${o.id}</b> · ${t(lang, `status_${o.status}`)}`,
      itemsText(o.items, lang),
      `${t(lang, 'deliveryAt')}: ${formatDelivery(o.deliveryAt, lang)}`,
      `${t(lang, 'total')}: <b>${money(o.total)}</b>`,
    ].join('\n')).join('\n\n');
    return ctx.reply(text, { parse_mode: 'HTML', reply_markup: appKeyboard(lang) });
  },

  async help(ctx) {
    const user = await User.findByTelegramId(ctx.from.id);
    const lang = langOf(user, ctx.from);
    const lines = [t(lang, 'contacts')];
    if (config.shop.phone) lines.push(`${t(lang, 'phone')}: ${config.shop.phone}`);
    if (config.shop.telegram) lines.push(`Telegram: @${config.shop.telegram}`);
    if (config.shop.instagram) lines.push(`Instagram: instagram.com/${config.shop.instagram}`);
    if (config.shop.address) lines.push(`Manzil: ${config.shop.address}`);
    lines.push('', t(lang, 'helpCommands'));
    return ctx.reply(lines.join('\n'), { reply_markup: appKeyboard(lang) });
  },

  async askPhone(ctx) {
    const user = await User.findByTelegramId(ctx.from.id);
    const lang = langOf(user, ctx.from);
    const kb = new Keyboard().requestContact(t(lang, 'sendPhone')).resized().oneTime();
    return ctx.reply(t(lang, 'askPhone'), { reply_markup: kb });
  },

  async contact(ctx) {
    const contact = ctx.message?.contact;
    const user = await User.upsertFromTelegram(ctx.from);
    const lang = langOf(user, ctx.from);
    if (!contact || (contact.user_id && contact.user_id !== ctx.from.id)) return ctx.reply(t(lang, 'ownPhoneOnly'));
    const phone = contact.phone_number.startsWith('+') ? contact.phone_number : `+${contact.phone_number}`;
    await User.setPhone(user.id, phone);
    await ctx.reply(t(lang, 'phoneSaved'), { reply_markup: { remove_keyboard: true } });
    if (config.webAppIsHttps) await ctx.reply(t(lang, 'openApp') + ' 👇', { reply_markup: appKeyboard(lang) });
    return undefined;
  },

  /** Mijoz chatga chek rasmini yuborsa — oxirgi karta-buyurtmaga biriktiriladi */
  async receiptPhoto(ctx) {
    const msg = ctx.message;
    const doc = msg.document && /^image\//.test(msg.document.mime_type || '') ? msg.document : null;
    const photo = msg.photo ? msg.photo[msg.photo.length - 1] : null;
    const fileInfo = photo || doc;
    if (!fileInfo) return undefined;

    const user = await User.findByTelegramId(ctx.from.id);
    const lang = langOf(user, ctx.from);
    const order = user && (await Order.latestAwaitingReceipt(user.id));
    if (!order) return ctx.reply(t(lang, 'noPendingOrder'), { reply_markup: appKeyboard(lang) });
    if (fileInfo.file_size && fileInfo.file_size > 8 * 1024 * 1024) return ctx.reply(t(lang, 'photoTooBig'));

    const file = await ctx.api.getFile(fileInfo.file_id);
    const res = await fetch(`https://api.telegram.org/file/bot${config.bot.token}/${file.file_path}`);
    if (!res.ok) throw new Error(`Faylni yuklab bo'lmadi: ${res.status}`);
    const data = Buffer.from(await res.arrayBuffer());
    const saved = await Upload.create({ mimeType: doc?.mime_type || 'image/jpeg', data });
    const updated = await Order.setReceipt(order.id, `/uploads/${saved.id}`);
    await notifyReceiptReceived(updated, data);
    return undefined;
  },

  /** Egasi Telegram'dan buyurtma holatini o'zgartiradi */
  async ownerOrderAction(ctx) {
    if (!isOwner(ctx.from.id)) return ctx.answerCallbackQuery({ text: "Ruxsat yo'q", show_alert: true });
    const [, status, id] = ctx.match;
    const order = await changeOrderStatus(Number(id), status);
    if (!order) return ctx.answerCallbackQuery({ text: 'Buyurtma topilmadi', show_alert: true });
    await ctx.answerCallbackQuery({ text: STATUS_UZ[status] });
    const msg = ctx.callbackQuery.message;
    const title = msg?.caption != null ? 'Chek keldi — buyurtma' : 'Yangi buyurtma';
    const text = ownerOrderText(order, title);
    const extra = { parse_mode: 'HTML', reply_markup: ownerButtons(order, { yandexApi: await yandexApiEnabled() }) };
    const edit = msg?.caption != null
      ? ctx.editMessageCaption({ caption: text, ...extra })
      : ctx.editMessageText(text, { ...extra, link_preview_options: { is_disabled: true } });
    return edit.catch(() => {});
  },

  /** Egasi Telegram'dan buyurtmani Yandex Dostavka'ga yuboradi */
  async ownerYandex(ctx) {
    if (!isOwner(ctx.from.id)) return ctx.answerCallbackQuery({ text: "Ruxsat yo'q", show_alert: true });
    const id = Number(ctx.match[1]);
    const order = await Order.findById(id);
    if (!order) return ctx.answerCallbackQuery({ text: 'Buyurtma topilmadi', show_alert: true });
    if (order.yandexClaimId) return ctx.answerCallbackQuery({ text: 'Allaqachon yuborilgan', show_alert: true });
    try {
      const yandex = require('../services/yandexDelivery');
      const r = await yandex.sendOrder(order);
      await Order.setYandex(id, r.claimId, r.status);
      const updated = await changeOrderStatus(id, 'YOLDA') || await Order.findById(id);
      await ctx.answerCallbackQuery({ text: `Yandex: ${yandex.STATUS_UZ[r.status] || r.status}` });
      const msg = ctx.callbackQuery.message;
      const fresh = await Order.findById(id);
      const text = ownerOrderText(fresh || updated, msg?.caption != null ? 'Chek keldi — buyurtma' : 'Yangi buyurtma');
      const extra = { parse_mode: 'HTML', reply_markup: ownerButtons(fresh || updated, { yandexApi: await yandexApiEnabled() }) };
      return (msg?.caption != null ? ctx.editMessageCaption({ caption: text, ...extra }) : ctx.editMessageText(text, { ...extra, link_preview_options: { is_disabled: true } })).catch(() => {});
    } catch (e) {
      return ctx.answerCallbackQuery({ text: e.message.slice(0, 190), show_alert: true });
    }
  },

  /** Mijoz lokatsiya yuborsa — oxirgi lokatsiyasiz buyurtmaga biriktiriladi */
  async location(ctx) {
    const loc = ctx.message?.location;
    const user = await User.findByTelegramId(ctx.from.id);
    const lang = langOf(user, ctx.from);
    const order = user && (await Order.latestWithoutCoords(user.id));
    if (!loc || !order) return ctx.reply(t(lang, 'noPendingLocation'), { reply_markup: { remove_keyboard: true } });
    const updated = await Order.setCoords(order.id, loc.latitude, loc.longitude);
    await ctx.reply(t(lang, 'locationSaved', { id: order.id }), { reply_markup: { remove_keyboard: true } });
    await toOwner(ownerOrderText(updated, '📍 Lokatsiya keldi — buyurtma'), { reply_markup: ownerButtons(updated, { yandexApi: await yandexApiEnabled() }) });
    if (config.bot.ownerId) await bot.api.sendLocation(config.bot.ownerId, loc.latitude, loc.longitude).catch(() => {});
    return undefined;
  },

  async fallback(ctx) {
    const user = ctx.from && (await User.findByTelegramId(ctx.from.id));
    return ctx.reply(t(langOf(user, ctx.from), 'openApp'), { reply_markup: appKeyboard(langOf(user, ctx.from)) });
  },
};

/** Buyurtma holatini o'zgartiradi va mijozga xabar yuboradi (Admin Panel va Telegram tugmalari uchun) */
async function changeOrderStatus(id, status) {
  const before = await Order.findById(id);
  if (!before) return null;
  if (before.status === status) return before;
  const order = await Order.setStatus(id, status);
  await notifyOrderStatus(order).catch((e) => console.error('Bot xabari yuborilmadi:', e.message));
  return order;
}

/** Mini App'dan buyurtma tushganda mijozga va egasiga xabar */
async function notifyOrderCreated(order) {
  if (!bot) return;
  const lang = langOf(order.user);
  const lines = [
    t(lang, 'orderAccepted'),
    '',
    `<b>${t(lang, 'order')} #${order.id}</b>`,
    itemsText(order.items, lang),
    '',
    `${t(lang, 'total')}: <b>${money(order.total)}</b>`,
    t(lang, 'deliveryYandex'),
    `${t(lang, 'payment')}: ${t(lang, order.paymentMethod === 'card' ? 'pay_card' : 'pay_cash')}`,
    `${t(lang, 'deliveryAt')}: <b>${formatDelivery(order.deliveryAt, lang)}</b>`,
    `${t(lang, 'address')}: ${locationText(order.location)}`,
  ];
  if (order.paymentMethod === 'card') {
    const pay = await Setting.payment();
    if (order.receiptUrl) lines.push('', t(lang, 'receiptAlready'));
    else if (pay.cardNumber) {
      lines.push(
        '',
        `<b>${t(lang, 'payByCard')}</b>`,
        `<code>${escapeHtml(pay.cardNumber)}</code>${pay.cardHolder ? `\n${escapeHtml(pay.cardHolder)}` : ''}`,
        `${t(lang, 'amount')}: <b>${money(order.total)}</b>`,
      );
      if (pay.note) lines.push(escapeHtml(pay.note));
      lines.push('', t(lang, 'sendReceipt'));
    } else lines.push('', t(lang, 'cardLater'));
  }
  await bot.api.sendMessage(order.user.telegramId, lines.join('\n'), {
    parse_mode: 'HTML', link_preview_options: { is_disabled: true },
  }).catch((e) => console.error('Mijozga xabar yuborilmadi:', e.message));
  await toOwner(ownerOrderText(order, 'Yangi buyurtma'), { reply_markup: ownerButtons(order, { yandexApi: await yandexApiEnabled() }) });
  if (hasCoords(order) && config.bot.ownerId) {
    await bot.api.sendLocation(config.bot.ownerId, order.latitude, order.longitude).catch(() => {});
  } else if (!hasCoords(order)) {
    await bot.api.sendMessage(order.user.telegramId, t(lang, 'askLocation', { id: order.id }), {
      reply_markup: new Keyboard().requestLocation(t(lang, 'sendLocationBtn')).resized().oneTime(),
    }).catch(() => {});
  }
}

/** Chek qabul qilinganda mijozga tasdiq, egasiga chek rasmi tugmalar bilan */
async function notifyReceiptReceived(order, imageBuffer) {
  if (!bot || !order.user?.telegramId) return;
  const lang = langOf(order.user);
  await bot.api.sendMessage(order.user.telegramId, t(lang, 'receiptReceived', { id: order.id })).catch(() => {});
  if (!config.bot.ownerId) return;
  const caption = `${ownerOrderText(order, 'Chek keldi — buyurtma')}\n\nSummani tekshiring va tasdiqlang`;
  const opts = { caption: caption.slice(0, 1024), parse_mode: 'HTML', reply_markup: ownerButtons(order, { yandexApi: await yandexApiEnabled() }) };
  try {
    if (imageBuffer) await bot.api.sendPhoto(config.bot.ownerId, new InputFile(imageBuffer, 'chek.jpg'), opts);
    else await toOwner(caption, { reply_markup: ownerButtons(order, { yandexApi: await yandexApiEnabled() }) });
  } catch (e) {
    console.warn('Egaga chek yuborilmadi (egasi botga /start bosganmi?):', e.message);
  }
}

/** Yangi fikr — egasiga xabar */
async function notifyReview(user, { rating, text, product }) {
  const stars = '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  await toOwner([
    `<b>Yangi fikr</b> ${stars}`,
    `Kimdan: ${escapeHtml(user.name)}${user.username ? ` (@${escapeHtml(user.username)})` : ''}`,
    `Mavzu: ${product ? escapeHtml(product.name) : 'Honim House haqida umumiy fikr'}`,
    '',
    escapeHtml(text),
    '',
    "<i>Fikrni Admin Panel → Izohlar bo'limida yashirish mumkin.</i>",
  ].join('\n'));
}

/** Holat o'zgarganda mijozga xabar */
async function notifyOrderStatus(order) {
  if (!bot || !order.user?.telegramId) return;
  const lang = langOf(order.user);
  const kb = order.status === 'YETKAZILDI' ? appKeyboard(lang) : undefined;
  await bot.api.sendMessage(order.user.telegramId, t(lang, `statusChanged_${order.status}`, { id: order.id }), { reply_markup: kb });
}

module.exports = {
  botController, notifyOrderCreated, notifyOrderStatus, notifyReceiptReceived, notifyReview, changeOrderStatus, setUserMenuButton,
};
