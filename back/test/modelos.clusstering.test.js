import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import { Readable } from "stream";
import jwt from "jsonwebtoken";
process.env.JWT_ACCESS_SECRET ||= "modelos-test-secret";
const token = jwt.sign({ sub: 7, rol_id: 2 }, process.env.JWT_ACCESS_SECRET);

const poolMock = { query: jest.fn(), connect: jest.fn() };
const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("POST /api/modelos/clustering (SSE)", () => {
  let app;

  beforeEach(() => {
    axiosFn.mockReset();
    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("proxy correcto a clustering stream", async () => {
    const sseStream = Readable.from([
      `data: ${JSON.stringify({ status: "training" })}\n\n`,
      `data: ${JSON.stringify({ status: "completed" })}\n\n`,
    ]);

    axiosFn.mockResolvedValueOnce({ data: sseStream });

    const res = await request(app)
      .post("/api/modelos/clustering").set("Authorization", "Bearer " + token)
      .send({ documento_id_sql: 1 });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");

    const cfg = axiosFn.mock.calls[0][0];
    expect(cfg.url).toContain("http://dscience-clustering:8007");
    expect(cfg.url).toContain("/api/cluster-stream");
  });
});