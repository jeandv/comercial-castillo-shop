import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.category.findMany({
    include: { Product: true }
  });
  console.log("Categories:", categories.map(c => ({ name: c.name, products: c.Product.length })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
