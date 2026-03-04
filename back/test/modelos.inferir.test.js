import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";

const poolMock = { query: jest.fn(), connect: jest.fn() };
const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("POST /api/modelos/inferir", () => {
  let app;

  beforeEach(() => {
    poolMock.query.mockReset();
    axiosFn.post.mockReset();

    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("400 si falta archivo o version_id", async () => {
    const res = await request(app).post("/api/modelos/inferir").field("version_id", "1");
    expect(res.status).toBe(400);
  });

  test("404 si el modelo no existe en DB", async () => {
    poolMock.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post("/api/modelos/inferir")
      .field("version_id", "999")
      .attach("file", Buffer.from("a,b\n1,2\n"), "test.csv");

    expect(res.status).toBe(404);
  });

  test("200 si proxy a Python OK y manda headers x-model-path + x-mongo-ref", async () => {
    poolMock.query.mockResolvedValueOnce({
      rows: [{ modelo_uri: "/tmp/model.joblib", mongo_ref: "abc", tipo_problema: "prediction" }],
    });

    axiosFn.post.mockResolvedValueOnce({ data: { ok: true, preview: [], total_rows: 2 } });

    const res = await request(app)
      .post("/api/modelos/inferir")
      .field("version_id", "1")
      .attach("file", Buffer.from("a,b\n1,2\n"), "test.csv");

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    const [, , cfg] = axiosFn.post.mock.calls[0];
    expect(cfg.headers["x-model-path"]).toBe("/tmp/model.joblib");
    expect(cfg.headers["x-mongo-ref"]).toBe("abc");
  });

  test("GET /api/modelos/disponibles retorna rows", async () => {
    poolMock.query.mockResolvedValueOnce({ rows: [{ id: 1, nombre_modelo: "M", version: "v.1" }] });

    const res = await request(app).get("/api/modelos/disponibles?tipo=prediction");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].id).toBe(1);
  });
});