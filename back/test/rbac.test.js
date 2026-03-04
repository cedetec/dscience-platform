import { describe, test, expect } from "@jest/globals";
import request from "supertest";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "test_secret";

const { requireAuth, requireRole } = await import("../src/routes/middlewares/auth.js");

describe("RBAC middleware", () => {
  const app = express();

  app.get("/protected", requireAuth, (req, res) => {
    res.json({ ok: true, user: req.user });
  });

  app.get("/admin", requireAuth, requireRole(1), (_req, res) => {
    res.json({ ok: true });
  });

  test("401 si falta token", async () => {
    const res = await request(app).get("/protected");
    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  test("401 si token inválido", async () => {
    const res = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer token_malo");

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  test("200 si token válido", async () => {
    const token = jwt.sign({ sub: 1, email: "a@a.com", rol_id: 2, nombre: "A" }, process.env.JWT_ACCESS_SECRET, {
      expiresIn: "1h",
    });

    const res = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.user.rol_id).toBe(2);
  });

  test("403 si rol no autorizado", async () => {
    const token = jwt.sign({ sub: 1, email: "a@a.com", rol_id: 2 }, process.env.JWT_ACCESS_SECRET, { expiresIn: "1h" });

    const res = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.ok).toBe(false);
  });

  test("200 si rol autorizado", async () => {
    const token = jwt.sign({ sub: 1, email: "a@a.com", rol_id: 1 }, process.env.JWT_ACCESS_SECRET, { expiresIn: "1h" });

    const res = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});