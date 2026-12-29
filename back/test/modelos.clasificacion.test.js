import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import { Readable } from "stream";
import jwt from "jsonwebtoken";
process.env.JWT_ACCESS_SECRET ||= "modelos-test-secret";
const token = jwt.sign({ sub: 7, rol_id: 2 }, process.env.JWT_ACCESS_SECRET);

const poolMock = { query: jest.fn(), connect: jest.fn() };

// axios en tu router se usa como función: axios({ ... })
const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("POST /api/modelos/classification (SSE)", () => {
  let app;

  beforeEach(() => {
    axiosFn.mockReset();
    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("200 + text/event-stream y proxy correcto", async () => {
    const sseStream = Readable.from([
      `data: ${JSON.stringify({ status: "training", epoch: 1, accuracy: 0.5 })}\n\n`,
      `data: ${JSON.stringify({ status: "completed" })}\n\n`,
    ]);

    axiosFn.mockResolvedValueOnce({ data: sseStream });

    const res = await request(app)
      .post("/api/modelos/classification").set("Authorization", "Bearer " + token)
      .send({ documento_id_sql: 1, algo: "rf" });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");
    expect(res.text).toContain("data:");
    expect(axiosFn).toHaveBeenCalled();

    const cfg = axiosFn.mock.calls[0][0];
    expect(cfg.method).toBe("post");
    expect(cfg.url).toContain("http://dscience-clasification:8008");
    expect(cfg.url).toContain("/api/classify-stream");
    expect(cfg.responseType).toBe("stream");
  });

  test("si axios falla, responde SSE con status:error", async () => {
    axiosFn.mockRejectedValueOnce(new Error("service down"));

    const res = await request(app)
      .post("/api/modelos/classification").set("Authorization", "Bearer " + token)
      .send({ documento_id_sql: 1 });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");
    expect(res.text).toContain('"status":"error"');
  });
});