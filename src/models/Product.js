const { prisma } = require('../database/connection');
const seedData = require('../../prisma/seed-data');

const Product = {
  findAll() {
    return prisma.product.findMany({ orderBy: { id: 'asc' } });
  },

  findById(id) {
    return prisma.product.findUnique({ where: { id: Number(id) } });
  },

  findManyByIds(ids) {
    return prisma.product.findMany({ where: { id: { in: ids.map(Number) } } });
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

  async seedIfEmpty() {
    const count = await prisma.product.count();
    if (count === 0) {
      await prisma.product.createMany({ data: seedData });
      console.log(`🍕 Baza bo'sh edi — ${seedData.length} ta pizza qo'shildi`);
    }
  },
};

module.exports = Product;
