import { describe, test, expect } from "@jest/globals";
import request from "supertest";
import express from "express";

describe("GET /api/health", () => {
  test("responde ok:true", async () => {
    const app = express();
    app.get("/api/health", (_req, res) => res.json({ ok: true }));

    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});