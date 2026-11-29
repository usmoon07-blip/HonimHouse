const { prisma } = require('../database/connection');

const userSelect = { id: true, name: true, phone: true, username: true, telegramId: true };

const Order = {
  create({ userId, items, total, location, comment }) {
    return prisma.order.create({
      data: { userId, items, total, location, comment },
      include: { user: { select: userSelect } },
    });
  },

  findAll({ status } = {}) {
    return prisma.order.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: userSelect } },
    });
  },

  findByUser(userId) {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  updateStatus(id, status) {
    return prisma.order.update({
      where: { id: Number(id) },
      data: { status },
      include: { user: { select: userSelect } },
    });
  },

  remove(id) {
    return prisma.order.delete({ where: { id: Number(id) } });
  },

  async stats() {
    const [total, pending, revenue] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'KUTILMOQDA' } }),
      prisma.order.aggregate({ _sum: { total: true } }),
    ]);
    return { total, pending, revenue: revenue._sum.total || 0 };
  },
};

module.exports = Order;
