import request from "supertest";
import app from "../app";
import { prisma } from "../prisma";

describe("Auth - Register (DB)", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  

  it("stores user in database", async () => {
    const email = `a+${Math.random().toString(36).slice(2)}@test.com`;
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "USER" });

    expect(res.status).toBe(201);

    const user = await prisma.user.findUnique({ where: { email } });
    expect(user).not.toBeNull();
    expect(user?.email).toBe(email);
  });
});
