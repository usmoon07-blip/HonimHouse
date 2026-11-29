const { prisma } = require('../database/connection');

function fullName(tgUser) {
  return [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || 'Mehmon';
}

const User = {
  findByTelegramId(telegramId) {
    return prisma.user.findUnique({ where: { telegramId: String(telegramId) } });
  },

  upsertFromTelegram(tgUser) {
    const telegramId = String(tgUser.id);
    const username = tgUser.username || null;
    return prisma.user.upsert({
      where: { telegramId },
      update: { username },
      create: { telegramId, name: fullName(tgUser), username },
    });
  },

  updatePhone(telegramId, phone) {
    return prisma.user.update({
      where: { telegramId: String(telegramId) },
      data: { phone },
    });
  },

  updateProfile(id, { name, phone }) {
    const data = {};
    if (name) data.name = name;
    if (phone) data.phone = phone;
    return prisma.user.update({ where: { id }, data });
  },
};

module.exports = User;
