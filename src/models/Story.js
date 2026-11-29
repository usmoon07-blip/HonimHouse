const { prisma } = require('../database/connection');

const ORDER_BY = [{ sortOrder: 'asc' }, { id: 'asc' }];

const Story = {
  listActive: () => prisma.story.findMany({ where: { isActive: true }, orderBy: ORDER_BY }),
  listAll: () => prisma.story.findMany({ orderBy: ORDER_BY }),
  create: (data) => prisma.story.create({ data }),
  update: (id, data) => prisma.story.update({ where: { id }, data }),
  remove: (id) => prisma.story.delete({ where: { id } }),
};

module.exports = Story;
