import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";

process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "test_secret";

const poolMock = { query: jest.fn() };

// Si tu auth usa bcrypt, esto ayuda; si no lo usa, no molesta.
await jest.unstable_mockModule("../src/db/postgres.js", () => ({
  __esModule: true,
  default: poolMock,
}));

// Import dinámico después de mockear
const { default: authRoutes } = await import("../src/routes/auth.js");

describe("POST /api/auth/login", () => {
  let app;

  beforeEach(() => {
    poolMock.query.mockReset();
    app = express();
    app.use(express.json());
    app.use("/api/auth", authRoutes);
  });

  test("404 si usuario no existe", async () => {
    poolMock.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "x@x.com", password: "1234" });

    expect(res.status).toBe(404);
    expect(res.body.ok).toBe(false);
  });

  test("401 si contraseña incorrecta", async () => {
    poolMock.query.mockResolvedValueOnce({
      rows: [{ id: 1, nombre: "A", email: "a@a.com", rol_id: 1, password: "hash_o_plain" }],
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "a@a.com", password: "BAD" });

    expect([401, 400]).toContain(res.status);
    expect(res.body.ok).toBe(false);
  });

  test("200 si credenciales correctas", async () => {
    // Ajusta password según tu auth real (plain o bcrypt)
    poolMock.query.mockResolvedValueOnce({
      rows: [{ id: 1, nombre: "A", email: "a@a.com", rol_id: 1, password: "1234" }],
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "a@a.com", password: "1234" });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.user.email).toBe("a@a.com");
    expect(res.body.token).toBeTruthy();
  });
});