import { describe, test, expect, jest, beforeEach, afterEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import { Readable } from "stream";

const poolMock = {
  query: jest.fn(),
  connect: jest.fn(),
};

const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("Modelos - prediction", () => {
  let app;

  beforeEach(() => {
    axiosFn.mockReset();
    axiosFn.post.mockReset();
    poolMock.query.mockReset();
    poolMock.connect.mockReset();

    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("POST /prediction proxy a /api/train-stream", async () => {
    const sseStream = Readable.from([`data: ${JSON.stringify({ status: "ok" })}\n\n`]);
    axiosFn.mockResolvedValueOnce({ data: sseStream });

    const res = await request(app).post("/api/modelos/prediction").send({ documento_id_sql: 1 });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");

    const cfg = axiosFn.mock.calls[0][0];
    expect(cfg.url).toContain("http://dscience-prediction:8006");
    expect(cfg.url).toContain("/api/train-stream");
  });

  test("POST /guardar => 400 si task_type inválido", async () => {
    const res = await request(app).post("/api/modelos/guardar").send({
      task_type: "x",
      nombreModelo: "M1",
      datasetId: 1,
      config: {},
    });
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  test("POST /guardar => guarda versión en Postgres + llama /save_model", async () => {
    // fija Date.now para que version sea estable
    const nowSpy = jest.spyOn(Date, "now").mockReturnValue(1700000000000);

    const client = {
      query: jest.fn(),
      release: jest.fn(),
    };
    poolMock.connect.mockResolvedValueOnce(client);

    // BEGIN
    client.query.mockResolvedValueOnce({});
    // SELECT modelo (no existe)
    client.query.mockResolvedValueOnce({ rows: [] });
    // INSERT modelos => id 10
    client.query.mockResolvedValueOnce({ rows: [{ id: 10 }] });

    // llamada a Python save_model
    axiosFn.post.mockResolvedValueOnce({
      data: { ok: true, modelo_uri: "/tmp/model.joblib", mongo_ref: "ref123" },
    });

    // INSERT versiones_modelos => retorna row
    client.query.mockResolvedValueOnce({
      rows: [{ id: 99, modelo_id: 10, version: "v.1700000000000", modelo_uri: "/tmp/model.joblib", mongo_ref: "ref123" }],
    });
    // COMMIT
    client.query.mockResolvedValueOnce({});

    const res = await request(app).post("/api/modelos/guardar").send({
      task_type: "prediction",
      nombreModelo: "Modelo Pred",
      datasetId: 1,
      config: { testSize: 0.2 },
      clusterNames: null,
    });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.version.id).toBe(99);

    expect(axiosFn.post).toHaveBeenCalled();
    expect(client.release).toHaveBeenCalled();

    nowSpy.mockRestore();
  });
});