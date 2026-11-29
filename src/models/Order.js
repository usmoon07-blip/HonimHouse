const { prisma } = require('../database/connection');

const USER_SELECT = { id: true, telegramId: true, name: true, username: true, phone: true, language: true };
const include = { user: { select: USER_SELECT } };

const Order = {
  create(data) {
    return prisma.order.create({ data, include });
  },

  findById(id) {
    return prisma.order.findUnique({ where: { id: Number(id) }, include });
  },

  listByUser(userId) {
    return prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  },

  list({ status } = {}) {
    return prisma.order.findMany({
      where: status && status !== 'ALL' ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: 300,
      include,
    });
  },

  setStatus(id, status) {
    return prisma.order.update({ where: { id: Number(id) }, data: { status }, include });
  },

  setReceipt(id, receiptUrl) {
    return prisma.order.update({ where: { id: Number(id) }, data: { receiptUrl, receiptAt: new Date() }, include });
  },

  /** Mijozning chek yuborilmagan oxirgi karta-buyurtmasi */
  latestAwaitingReceipt(userId) {
    return prisma.order.findFirst({
      where: { userId, status: 'KUTILMOQDA', paymentMethod: 'card', receiptUrl: null },
      orderBy: { createdAt: 'desc' },
    });
  },

  /** Mijozga yetkazilgan taomlar ID'lari (izoh qoldirish uchun) */
  async deliveredProductIds(userId) {
    const orders = await prisma.order.findMany({ where: { userId, status: 'YETKAZILDI' }, select: { items: true } });
    const ids = new Set();
    for (const o of orders) for (const i of Array.isArray(o.items) ? o.items : []) if (i.productId) ids.add(i.productId);
    return [...ids];
  },

  setYandex(id, yandexClaimId, yandexStatus) {
    return prisma.order.update({ where: { id: Number(id) }, data: { yandexClaimId, yandexStatus }, include });
  },

  remove(id) {
    return prisma.order.delete({ where: { id: Number(id) } });
  },

  async stats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const [pending, active, receipts, delivered, revenue, today] = await Promise.all([
      prisma.order.count({ where: { status: 'KUTILMOQDA' } }),
      prisma.order.count({ where: { status: { in: ['TAYYORLANMOQDA', 'YOLDA'] } } }),
      prisma.order.count({ where: { status: 'KUTILMOQDA', receiptUrl: { not: null } } }),
      prisma.order.count({ where: { status: 'YETKAZILDI' } }),
      prisma.order.aggregate({ where: { status: 'YETKAZILDI' }, _sum: { total: true } }),
      prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
    ]);
    return { pending, active, receipts, delivered, revenue: revenue._sum.total || 0, today };
  },
};

module.exports = Order;
