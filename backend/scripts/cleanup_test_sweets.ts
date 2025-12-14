import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const patterns = ['Playwright', 'E2E Test'];
  const where = {
    OR: patterns.map((p) => ({ name: { contains: p } })),
  } as any;

  const toDelete = await prisma.sweet.findMany({ where });
  console.log(`Found ${toDelete.length} test sweets to delete.`);
  if (toDelete.length > 0) {
    const ids = toDelete.map((s) => s.id);
    await prisma.sweet.deleteMany({ where: { id: { in: ids } } });
    console.log(`Deleted sweets: ${ids.join(', ')}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
