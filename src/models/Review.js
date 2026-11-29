const { prisma } = require('../database/connection');

const toPublic = (r) => ({
  id: r.id,
  rating: r.rating,
  text: r.text,
  createdAt: r.createdAt,
  productId: r.product?.id,
  productName: r.product?.name,
  productNameRu: r.product?.nameRu,
  productNameEn: r.product?.nameEn,
  author: r.user?.name || 'Mijoz',
  general: !r.product,
});

const Review = {
  async listPublic({ productId, take = 50 } = {}) {
    const rows = await prisma.review.findMany({
      where: { isVisible: true, ...(productId ? { productId } : {}) },
      include: { user: { select: { name: true } }, product: { select: { id: true, name: true, nameRu: true, nameEn: true } } },
      orderBy: { createdAt: 'desc' },
      take,
    });
    return rows.map(toPublic);
  },

  listByUser(userId) {
    return prisma.review.findMany({ where: { userId }, select: { productId: true, rating: true, text: true } });
  },

  upsert(userId, productId, { rating, text }) {
    return prisma.review.upsert({
      where: { userId_productId: { userId, productId } },
      update: { rating, text },
      create: { userId, productId, rating, text },
    });
  },

  /** Umumiy fikr (taomga bog'lanmagan): har mijozda bitta, qayta yozsa yangilanadi */
  async saveGeneral(userId, { rating, text }) {
    const existing = await prisma.review.findFirst({ where: { userId, productId: null } });
    if (existing) return prisma.review.update({ where: { id: existing.id }, data: { rating, text, isVisible: true } });
    return prisma.review.create({ data: { userId, productId: null, rating, text } });
  },

  listAll() {
    return prisma.review.findMany({
      include: { user: { select: { name: true, username: true, phone: true } }, product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
  },

  setVisible(id, isVisible) {
    return prisma.review.update({ where: { id }, data: { isVisible } });
  },

  remove(id) {
    return prisma.review.delete({ where: { id } });
  },

  ratings() {
    return prisma.review.groupBy({ by: ['productId'], where: { isVisible: true, productId: { not: null } }, _avg: { rating: true }, _count: { _all: true } });
  },

  count() {
    return prisma.review.count();
  },
};

module.exports = Review;
