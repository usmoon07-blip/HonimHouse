const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: ['warn'],
});

async function connectDatabase() {
  await prisma.$connect();
  console.log('🗄️  PostgreSQL (Neon) bazasiga ulandi');
}

module.exports = { prisma, connectDatabase };
