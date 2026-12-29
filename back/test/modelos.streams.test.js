import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import { Readable } from "stream";
import jwt from "jsonwebtoken";
process.env.JWT_ACCESS_SECRET ||= "streams-test";
const token = jwt.sign({sub:7,rol_id:2}, process.env.JWT_ACCESS_SECRET);

const poolMock = { query: jest.fn(), connect: jest.fn() };
const axiosFn = jest.fn();
axiosFn.post = jest.fn();

await jest.unstable_mockModule("../src/db/postgres.js", () => ({ __esModule: true, default: poolMock }));
await jest.unstable_mockModule("axios", () => ({ __esModule: true, default: axiosFn }));

const { default: modelosRoutes } = await import("../src/routes/modelos.js");

describe("Contrato de servicios de entrenamiento (SSE)", () => {
  let app;

  beforeEach(() => {
    axiosFn.mockReset();
    app = express();
    app.use(express.json());
    app.use("/api/modelos", modelosRoutes);
  });

  test("el servicio retirado de optimización no recibe solicitudes", async () => {
    await request(app).post("/api/modelos/optimization").set("Authorization","Bearer "+token).expect(404);
    expect(axiosFn).not.toHaveBeenCalled();
  });

  test.each([
    ["classification","clasification:8008/api/classify-stream"],
    ["prediction","prediction:8006/api/train-stream"],
    ["clustering","clustering:8007/api/cluster-stream"],
  ])("%s usa el propietario autenticado", async (task, destination) => {
    axiosFn.mockResolvedValueOnce({data:Readable.from(['data: {"status":"completed"}\n\n'])});
    const res = await request(app).post("/api/modelos/"+task)
      .set("Authorization","Bearer "+token).send({owner_id:"999"}).expect(200);
    expect(res.headers["content-type"]).toContain("text/event-stream");
    expect(axiosFn.mock.calls[0][0]).toMatchObject({
      url:"http://dscience-"+destination, data:{owner_id:"7"}
    });
  });
});
