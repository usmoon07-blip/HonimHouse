const { PrismaClient } = require('@prisma/client');
const products = require('./seed-data');

const prisma = new PrismaClient();

async function main() {
  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { name: p.name } });
    if (!exists) {
      await prisma.product.create({ data: p });
      console.log(`✅ Qo'shildi: ${p.name}`);
    } else {
      console.log(`↪️  Allaqachon bor: ${p.name}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
