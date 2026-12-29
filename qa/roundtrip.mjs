import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import users from "./src/routes/users.js";
import {requireAuth} from "./src/routes/middlewares/auth.js";
import models from "./src/routes/modelos.js";
import pool from "./src/db/postgres.js";

const app = express();
app.use(express.json(), models);
app.use("/usuarios",requireAuth,users);
const auth = role => "Bearer " + jwt.sign({sub:1,rol_id:role}, process.env.JWT_ACCESS_SECRET,{expiresIn:"5m"});
const get = path => request(app).get(path).set("Authorization", auth(2)).expect(200);
const post = (path, body) => request(app).post(path).set("Authorization", auth(2)).send(body).expect(200);
const report = { runs:[], details:{}, versions:{} };
try {
  for (const path of ["/stats","/disponibles","/usuarios"]) await request(app).get(path).expect(401);
  for (const role of [2,3]) {
    for (const [method,path] of [["post","/usuarios"],["put","/usuarios/1"],["delete","/usuarios/1"]]) {
      await request(app)[method](path).set("Authorization",auth(role)).send({}).expect(403);
    }
  }
  await request(app).post("/usuarios").set("Authorization",auth(1)).send({}).expect(400);
  const usersResponse = await request(app).get("/usuarios").set("Authorization",auth(1)).expect(200);
  assert.equal(usersResponse.body.length,1);
  assert.equal(usersResponse.body[0].email,"qa@example.org");
  for (const task of ["classification","prediction","clustering"]) {
    const runs = [];
    const clustering = task === "clustering";
    for (const iteration of [1,2]) {
      const input = {datasetId:task, algorithm:clustering ? "kmeans" : "rf",
        config:clustering ? {clustersK:iteration+1,maxIter:100} : {n_estimators:iteration*10},
        ...(!clustering && {targetColumn:"Resultado",testSize:0.2})};
      const {text} = await post("/"+task,input);
      const events = text.trim().split("\n\n").map(line => JSON.parse(line.slice(6)));
      const result = events.at(-1);
      assert.equal(result.status,"completed",result.message);
      assert.ok(events.every(e=> !("epoch" in e || "progress" in e)));
      const payload = {datasetId:task,task_type:task,training_id:result.training_id,
        nombreModelo:"QA "+task,config:result.config,version_changes:"Versión "+iteration,
        version_reason:"Validación de persistencia",metrics:{accuracy:999}};
      const {body:saved} = await post("/guardar",payload);
      assert.equal(saved.version.version,"v"+iteration);
      const {body:detail} = await get("/training-runs/"+saved.run_id);
      assert.equal(detail.version_changes,payload.version_changes);
      assert.equal(detail.version_reason,payload.version_reason);
      assert.deepEqual(detail.metrics,result.metrics);
      assert.deepEqual(detail.hyperparams,result.config);
      assert.equal(Number(detail.duration_sec),result.duration_sec);
      assert.equal(detail.status,"SUCCESS");
      runs.push(detail);
      report.details[saved.run_id]=detail;
    }
    const {body:versions} = await get("/training-runs/"+runs[1].run_id+"/versions");
    assert.deepEqual(versions.map(v=>v.version),["v2","v1"]);
    assert.ok(versions.every(v=>!v.metrics.scatter_data && !v.metrics.confusion_matrix));
    for(const detail of runs) report.versions[detail.run_id]=versions;
    console.error("OK",task,"v1/v2");
  }
  report.runs=(await get("/training-runs")).body;
  assert.equal(report.runs.length,6);
  assert.ok(report.runs.every(r=>!r.metrics.scatter_data));
  console.log(JSON.stringify(report));
} finally { await pool.end(); }
