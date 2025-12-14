import { prisma } from "../prisma";

// Ensure a clean state before each test by clearing relevant tables.
beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
