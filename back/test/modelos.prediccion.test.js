import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_ACCESS_SECRET ||= "modelos-test-secret";
const token = jwt.sign({ sub: 7, rol_id: 2 }, process.env.JWT_ACCESS_SECRET);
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

    const res = await request(app).post("/api/modelos/prediction").set("Authorization", "Bearer " + token).send({ documento_id_sql: 1 });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");

    const cfg = axiosFn.mock.calls[0][0];
    expect(cfg.url).toContain("http://dscience-prediction:8006");
    expect(cfg.url).toContain("/api/train-stream");
  });

  test("POST /guardar => 400 si task_type inválido", async () => {
    const res = await request(app).post("/api/modelos/guardar").set("Authorization", "Bearer " + token).send({
      task_type: "x",
      nombreModelo: "M1",
      datasetId: 1,
      config: {},
    });
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  test("POST /guardar => guarda versión en Postgres + llama /save_model", async () => {
    const client = {
      query: jest.fn(),
      release: jest.fn(),
    };
    poolMock.connect.mockResolvedValueOnce(client);
    poolMock.query.mockResolvedValueOnce({ rows: [{ run_id: 12 }] });

    // BEGIN
    client.query.mockResolvedValueOnce({});
    // Lock por nombre y SELECT del modelo.
    client.query.mockResolvedValueOnce({});
    client.query.mockResolvedValueOnce({ rows: [] });
    // INSERT modelos => id 10
    client.query.mockResolvedValueOnce({ rows: [{ id: 10 }] });

    // llamada a Python save_model
    axiosFn.post.mockResolvedValueOnce({
      data: { ok: true, metrics: { mae: 1.23456 }, modelo_uri: "/tmp/model.joblib", mongo_ref: "ref123" },
    });

    // Reserva el número y guarda la versión.
    client.query.mockResolvedValueOnce({ rows: [{ version_counter: 1 }] });
    client.query.mockResolvedValueOnce({
      rows: [{ id: 99, modelo_id: 10, version: "v1", modelo_uri: "/tmp/model.joblib", mongo_ref: "ref123" }],
    });
    // UPDATE training_runs + COMMIT
    client.query.mockResolvedValueOnce({});
    client.query.mockResolvedValueOnce({});

    const res = await request(app).post("/api/modelos/guardar").set("Authorization", "Bearer " + token).send({
      task_type: "prediction",
      training_id: "a".repeat(32),
      nombreModelo: "Modelo Pred",
      datasetId: 1,
      config: { testSize: 0.2 },
      clusterNames: null,
      version_changes: " Ajusté variables ",
      version_reason: "Mejor cobertura",
    });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.version.id).toBe(99);

    expect(axiosFn.post.mock.calls[0][1]).toMatchObject({ owner_id: "7", training_id: "a".repeat(32) });
    expect(JSON.parse(client.query.mock.calls[6][1][3])).toEqual({mae: 1.23456});
    expect(client.release).toHaveBeenCalled();
    expect(poolMock.query.mock.calls[0][1].slice(-3)).toEqual([7, "Ajusté variables", "Mejor cobertura"]);
    expect(client.query.mock.calls.at(-1)[0]).toBe("COMMIT");

    expect(res.body.version.version).toBe("v1");
    expect(client.query.mock.calls[5][1].slice(0, 3)).toEqual([10, "v1", 1]);
  });
});