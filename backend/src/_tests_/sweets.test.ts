import request from "supertest";
import app from "../app";
import { prisma } from "../prisma";

describe("Sweets API", () => {
  // Before each test, clear the sweets table to ensure a clean state
  beforeEach(async () => {
    await prisma.sweet.deleteMany();
  });

  // Test: Allow authorized user to list sweets
  it("allows authorized user to list sweets", async () => {
    const email = `u+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "USER" });

    const login = await request(app).post("/api/auth/login").send({ email, password: "123456" });
    const token = login.body.token;

    const res = await request(app).get("/api/sweets").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true); // Ensure response is an array of sweets
  });

  // Test: Prevent non-admin from deleting a sweet
  it("prevents non-admin from deleting a sweet", async () => {
    const email = `u+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "USER" });
    const token = (await request(app).post("/api/auth/login").send({ email, password: "123456" })).body.token;

    // Create a sweet in the database directly as admin (bypassing authorization)
    const sweet = await prisma.sweet.create({ data: { name: "Candy", category: "Gummy", price: 10, quantity: 5 } });

    // Attempt to delete the sweet as a non-admin user
    const res = await request(app).delete(`/api/sweets/${sweet.id}`).set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403); // Forbidden for non-admin
  });

  // Test: Allow admin to delete a sweet
  it("allows admin to delete sweet", async () => {
    const email = `a+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "ADMIN" });
    const token = (await request(app).post("/api/auth/login").send({ email, password: "123456" })).body.token;

    // Create a sweet in the database directly as admin
    const sweet = await prisma.sweet.create({ data: { name: "Lollipop", category: "Hard", price: 5, quantity: 8 } });

    // Admin deletes the sweet
    const res = await request(app).delete(`/api/sweets/${sweet.id}`).set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204); // No content on successful delete
  });

  // Test: Create a new sweet
  it("creates a new sweet", async () => {
    const adminEmail = `admin+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email: adminEmail, password: "admin123", role: "ADMIN" });

    const login = await request(app).post("/api/auth/login").send({ email: adminEmail, password: "admin123" });
    const token = login.body.token;

    const newSweet = {
      name: "Gummy Bears",
      category: "Candy",
      price: 7,
      quantity: 20,
    };

    const res = await request(app)
      .post("/api/sweets")
      .set("Authorization", `Bearer ${token}`)
      .send(newSweet);

    expect(res.status).toBe(201);
    expect(res.body.name).toBe(newSweet.name); // Ensure sweet is created with the right name
    expect(res.body.category).toBe(newSweet.category);
  });

  // Test: Update a sweet
  it("updates a sweet", async () => {
    const adminEmail = `admin+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email: adminEmail, password: "admin123", role: "ADMIN" });

    const login = await request(app).post("/api/auth/login").send({ email: adminEmail, password: "admin123" });
    const token = login.body.token;

    // Create a sweet
    const sweet = await prisma.sweet.create({
      data: { name: "Lollipop", category: "Hard", price: 5, quantity: 10 },
    });

    const updatedSweet = {
      name: "Chocolate Lollipop",
      category: "Chocolate",
      price: 6,
      quantity: 15,
    };

    const res = await request(app)
      .put(`/api/sweets/${sweet.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send(updatedSweet);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe(updatedSweet.name);
    expect(res.body.category).toBe(updatedSweet.category);
    expect(res.body.price).toBe(updatedSweet.price);
  });

  // Test: Search sweets by category
  it("searches sweets by category", async () => {
    const adminEmail = `admin+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email: adminEmail, password: "admin123", role: "ADMIN" });

    const login = await request(app).post("/api/auth/login").send({ email: adminEmail, password: "admin123" });
    const token = login.body.token;

    // Create some sweets
    await prisma.sweet.create({
      data: { name: "Candy", category: "Gummy", price: 5, quantity: 10 },
    });
    await prisma.sweet.create({
      data: { name: "Chocolate", category: "Candy", price: 7, quantity: 5 },
    });

    const res = await request(app)
      .get("/api/sweets/search?category=Candy")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0); // Ensure we get sweets matching the category
  });
});
