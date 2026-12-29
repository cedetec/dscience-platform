import express from "express";
import cors from "cors";
import connectMongo from "./src/db/mongo.js";
import routes from "./src/routes/index.js";
import modelosRoutes from "./src/routes/modelos.js";


const app = express();
app.use(
  cors({
    origin: [
      "http://localhost:8081",
      "http://localhost:3000",
      "https://dscience.cedetec.cl",
      "http://dscience.cedetec.cl",
      "https://dscience.strategiccode.cl",
    ],
    credentials: true,
  })
);
app.use(express.json());

connectMongo();

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/modelos", modelosRoutes);
app.use("/api", routes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Back listening on", PORT));
