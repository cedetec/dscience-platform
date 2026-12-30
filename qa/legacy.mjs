// Run only against the disposable database created by qa/run.sh.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";
import express from "express";
import request from "supertest";
import auth from "./src/routes/auth.js";
import models from "./src/routes/modelos.js";
import pool from "./src/db/postgres.js";

assert.equal(process.env.POSTGRES_DB, "legacy_qa");
assert.equal(process.env.POSTGRES_HOST, "postgres");
assert.equal(process.env.MONGO_URI, "mongodb://mongo:27017/dscience_db");
const mongo = new MongoClient(process.env.MONGO_URI);
const app = express();
app.use(express.json(), auth, models);
const password = randomUUID();
const email = "legacy@example.org";
try {
  await mongo.connect();
  const {insertedId} = await mongo.db().collection("inference_results").insertOne({
    file_name:"original.csv", algorithm:"prediction", total_rows:1, details:[{resultado:13.5}]
  });
  await pool.query("INSERT INTO usuario (email,nombre,password,rol_id) VALUES ($1,'QA',$2,2)",
    [email,await bcrypt.hash(password,10)]);
  await pool.query("INSERT INTO modelos (nombre,tipo_problema,owner_id) VALUES ('Anterior','prediction',1)");
  await pool.query(`INSERT INTO versiones_modelos (modelo_id,version,modelo_uri,created_at)
    VALUES (1,'v.200','/app/models_storage/b.joblib','2025-02-01'),
           (1,'v.100','/app/models_storage/a.joblib','2025-01-01')`);
  await pool.query(`INSERT INTO training_runs (version_id,algoritmo,status,metrics,created_by)
    VALUES (2,'prediction','SUCCESS','{"mae":0.25,"r2_score":0.9}', '1')`);
  await pool.query("INSERT INTO inferencias (version_modelo_id,usuario_id,mongo_detail_ref) VALUES (2,1,$1)",[String(insertedId)]);

  for (let attempt=0;attempt<2;attempt++) {
    for (const name of ["001_execution_notes.sql","002_model_version_numbers.sql"]) {
      await pool.query(await readFile("./src/db/migrations/"+name,"utf8"));
    }
  }
  const {body:{token}}=await request(app).post("/login").send({email,password}).expect(200);
  const get = path => request(app).get(path).set("Authorization","Bearer "+token).expect(200);
  const {body:runs}=await get("/training-runs");
  assert.equal(runs.length,1);
  assert.equal(runs[0].version,"v1");
  assert.deepEqual(runs[0].metrics,{mae:0.25,r2_score:0.9});
  const {body:history}=await get("/inferencias");
  assert.equal(history.length,1);
  assert.equal(history[0].version,"v1");
  const {body:detail}=await get("/inferencias/"+history[0].inferencia_id+"/detalle");
  assert.deepEqual(detail.data.details,[{resultado:13.5}]);
  const {rows}=await pool.query("SELECT id,version,legacy_version,modelo_uri FROM versiones_modelos ORDER BY version_number");
  assert.deepEqual(rows,[
    {id:2,version:"v1",legacy_version:"v.100",modelo_uri:"/app/models_storage/a.joblib"},
    {id:1,version:"v2",legacy_version:"v.200",modelo_uri:"/app/models_storage/b.joblib"}
  ]);
  assert.equal((await pool.query("SELECT version_counter FROM modelos")).rows[0].version_counter,2);
  console.error("OK legacy PostgreSQL, authentication, metrics, version IDs and MongoDB inference details");
} finally {
  await mongo.close();
  await pool.end();
}
