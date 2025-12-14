import request from "supertest";
import app from "../app";

describe("Sweets - Protected Route", () => {
  // Test for authorized access to protected route
  it("should return 200 for authorized users", async () => {
    const email = `a+${Math.random().toString(36).slice(2)}@test.com`;
    await request(app)
      .post("/api/auth/register")
      .send({ email, password: "123456", role: "USER" });

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "123456" });

    const token = loginRes.body.token; // Get token from login response

    const res = await request(app)
      .get("/api/sweets") // Protected route
      .set("Authorization", `Bearer ${token}`); // Send token in the Authorization header

    expect(res.status).toBe(200); // Success if authorized
  });

  // Test for unauthorized access (no token provided)
  it("should return 401 if no token is provided", async () => {
    const res = await request(app)
      .get("/api/sweets");

    expect(res.status).toBe(401); // Unauthorized, token is missing
  });

  // Test for invalid token
  it("should return 403 if invalid token is provided", async () => {
    const res = await request(app)
      .get("/api/sweets")
      .set("Authorization", "Bearer invalidtoken");

    expect(res.status).toBe(403); // Forbidden, invalid token
  });
});
