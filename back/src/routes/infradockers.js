import { readFile } from "node:fs/promises";
import express from "express";
import { requireRole } from "./middlewares/auth.js";

const router = express.Router();

router.get("/docker-stats", requireRole(1, 2), async (req, res) => {
  try {
    const { data, timestamp } = JSON.parse(await readFile("/tmp/dscience-stats.json", "utf8"));
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > 45000 || !Array.isArray(data)) {
      throw new Error("El resumen de Docker está vencido o incompleto");
    }
    res.set("Cache-Control", "no-store").json({ ok: true, data, timestamp });
  } catch (error) {
    console.error("Monitor de infraestructura", error.message);
    res.status(503).json({ ok: false, msg: "No se pudo actualizar el estado de los servicios." });
  }
});

export default router;
