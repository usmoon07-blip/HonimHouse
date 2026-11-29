const { PrismaClient } = require('@prisma/client');
const { seedIfEmpty } = require('./seed-data');

const prisma = new PrismaClient();

seedIfEmpty(prisma)
  .then(() => console.log('Seed tayyor'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
