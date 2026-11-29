const { prisma } = require('../database/connection');
const { seedIfEmpty } = require('../../prisma/seed-data');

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

  /** Baza bo'sh bo'lsa — 4 ta honim va 4 ta story yoziladi */
  seedIfEmpty() {
    return seedIfEmpty(prisma);
  },
};

module.exports = Product;
