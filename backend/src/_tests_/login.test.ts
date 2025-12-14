import request from "supertest";
import app from "../app";

describe("Auth - Login", () => {
  // Test for successful login
  it("logs in a user with valid credentials", async () => {
    const email = `a+${Math.random().toString(36).slice(2)}@test.com`;
    // Register the user first
    await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "USER" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "123456" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined(); // Ensure that a JWT token is returned
  });

  // Test for invalid login (wrong credentials)
  it("returns 401 with invalid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "invalid@test.com", password: "wrongpassword" });

    expect(res.status).toBe(401); // Unauthorized
    expect(res.body.message).toBe("Invalid email or password");
  });
});
