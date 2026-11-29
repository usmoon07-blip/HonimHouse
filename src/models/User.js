const { prisma } = require('../database/connection');
const { normalizeLang, LANGS } = require('../utils/i18n');

const fullName = (tg) => [tg.first_name, tg.last_name].filter(Boolean).join(' ') || tg.username || 'Mehmon';

const User = {
  /** Telegram foydalanuvchisini bazaga yozadi. Ism faqat birinchi marta olinadi (keyin mijoz o'zi o'zgartiradi) */
  upsertFromTelegram(tg) {
    const telegramId = String(tg.id);
    const username = tg.username || null;
    return prisma.user.upsert({
      where: { telegramId },
      update: { username },
      create: { telegramId, name: fullName(tg), username, language: normalizeLang(tg.language_code) },
    });
  },

  findByTelegramId(telegramId) {
    return prisma.user.findUnique({ where: { telegramId: String(telegramId) } });
  },

  findById(id) {
    return prisma.user.findUnique({ where: { id } });
  },

  setPhone(id, phone) {
    return prisma.user.update({ where: { id }, data: { phone } });
  },

  setLanguage(id, language) {
    return prisma.user.update({ where: { id }, data: { language: LANGS.includes(language) ? language : 'uz' } });
  },

  updateProfile(id, { name, phone }) {
    const data = {};
    if (name) data.name = name;
    if (phone) data.phone = phone;
    return prisma.user.update({ where: { id }, data });
  },

  count() {
    return prisma.user.count();
  },
};

module.exports = User;
