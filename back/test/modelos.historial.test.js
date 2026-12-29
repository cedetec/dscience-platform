import { describe, test, expect, jest } from "@jest/globals";
import request from "supertest";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_ACCESS_SECRET ||= "historial-test";
const query = jest.fn();
await jest.unstable_mockModule("../src/db/postgres.js", () => ({default:{query}}));
const {default: routes} = await import("../src/routes/modelos.js");
const app = express();
app.use(express.json(), routes);
const user = "Bearer " + jwt.sign({sub:3,rol_id:3},process.env.JWT_ACCESS_SECRET);

describe("Acceso restringido a investigación y administración", () => {
  test.each(["/training-runs","/training-runs/1","/training-runs/1/versions",
    "/prediction","/classification","/clustering","/guardar"])("%s",async path=>{
    const send = () => path.startsWith("/training") ? request(app).get(path) : request(app).post(path);
    await send().expect(401);
    await send().set("Authorization",user).expect(403);
    expect(query).not.toHaveBeenCalled();
  });
});
