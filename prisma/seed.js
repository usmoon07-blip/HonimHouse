const { PrismaClient } = require('@prisma/client');
const { products, stories } = require('./seed-data');

const prisma = new PrismaClient();

async function main() {
  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { name: p.name } });
    if (exists) console.log(`↪️  Allaqachon bor: ${p.name}`);
    else {
      await prisma.product.create({ data: p });
      console.log(`✅ Pizza qo'shildi: ${p.name}`);
    }
  }
  if ((await prisma.story.count()) === 0) {
    await prisma.story.createMany({ data: stories });
    console.log(`✅ ${stories.length} ta story qo'shildi`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
