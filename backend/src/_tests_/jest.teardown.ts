import { prisma } from "../prisma";

afterAll(async () => {
  await prisma.$disconnect(); // Disconnect after all tests run
});
