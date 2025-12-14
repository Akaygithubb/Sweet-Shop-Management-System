import request from "supertest";
import app from "../app";

describe("Health Check", () => {
  it("returns OK", async () => {
    const response = await request(app).get("/health");
    expect(response.text).toBe("OK");
  });
});
