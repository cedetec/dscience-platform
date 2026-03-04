import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import { Readable } from "stream";

const poolMock = { query: jest.fn(), connect: jest.fn() };
const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("POST /api/modelos/optimization (SSE)", () => {
  let app;

  beforeEach(() => {
    axiosFn.mockReset();
    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("proxy correcto a optimize-stream", async () => {
    const sseStream = Readable.from([`data: ${JSON.stringify({ status: "ok" })}\n\n`]);
    axiosFn.mockResolvedValueOnce({ data: sseStream });

    const res = await request(app).post("/api/modelos/optimization").send({ documento_id_sql: 1 });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");

    const cfg = axiosFn.mock.calls[0][0];
    expect(cfg.url).toContain("http://dscience-optimizacion:8009");
    expect(cfg.url).toContain("/api/optimize-stream");
  });
});