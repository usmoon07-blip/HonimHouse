const { prisma } = require('../database/connection');
const { products: seedProducts, stories: seedStories } = require('../../prisma/seed-data');

const ORDER_BY = [{ sortOrder: 'asc' }, { id: 'asc' }];

const Product = {
  listPublic() {
    return prisma.product.findMany({ where: { isActive: true }, orderBy: ORDER_BY });
  },

  listAll() {
    return prisma.product.findMany({ orderBy: ORDER_BY });
  },

  findById(id) {
    return prisma.product.findUnique({ where: { id: Number(id) } });
  },

  findManyActive(ids) {
    return prisma.product.findMany({ where: { id: { in: ids.map(Number) }, isActive: true } });
  },

  create(data) {
    return prisma.product.create({ data });
  },

  update(id, data) {
    return prisma.product.update({ where: { id: Number(id) }, data });
  },

  remove(id) {
    return prisma.product.delete({ where: { id: Number(id) } });
  },

  /** Baza bo'sh bo'lsa — 4 ta pizza va 4 ta story yoziladi */
  async seedIfEmpty() {
    if ((await prisma.product.count()) === 0) {
      await prisma.product.createMany({ data: seedProducts });
      console.log(`🍕 Baza bo'sh edi — ${seedProducts.length} ta pizza qo'shildi`);
    }
    if ((await prisma.story.count()) === 0) {
      await prisma.story.createMany({ data: seedStories });
      console.log(`📸 ${seedStories.length} ta story qo'shildi`);
    }
  },
};

module.exports = Product;
