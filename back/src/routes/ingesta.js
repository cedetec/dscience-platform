import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import pool from "../db/postgres.js";
// 1. IMPORTACIONES FALTANTES AGREGADAS AQUÍ:
import { MongoClient, ObjectId } from "mongodb"; 

const router = express.Router();

// Configuración
const upload = multer({ storage: multer.memoryStorage() });
const INGESTION_SERVICE_URL = "http://ingestion_service:8000";
// Aseguramos que lea la variable de entorno o use el default
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";
const DB_NAME = "dscience_db"; // Debe coincidir con el usado en Python

// ==========================================
// 1. POST /api/ingesta/upload
// Subir archivo al microservicio de ingesta
// ==========================================
router.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, msg: "No se envió ningún archivo" });
  }

  const { usuario_id } = req.body; 

  try {
    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    const response = await axios.post(`${INGESTION_SERVICE_URL}/ingest`, formData, {
      headers: { ...formData.getHeaders() },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error || "Error en microservicio de ingesta");
    }

    const { mongo_id, rows } = response.data;

    const pgResult = await pool.query(
      `INSERT INTO documentos (titulo, owner_id, mongo_ref, creado_en) 
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [req.file.originalname, usuario_id, mongo_id]
    );

    res.json({
      ok: true,
      msg: "Archivo procesado y guardado exitosamente",
      documento: pgResult.rows[0],
      detalles: { total_filas: rows }
    });

  } catch (error) {
    console.error("Error en orquestador de ingesta:", error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ==========================================
// 2. GET /api/ingesta/documentos
// Listar documentos disponibles en Postgres
// ==========================================
router.get("/documentos", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, titulo, creado_en FROM documentos ORDER BY creado_en DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener documentos" });
  }
});

// ==========================================
// 3. GET /api/ingesta/documentos/:id/columnas
// Obtener columnas detectadas (desde Mongo)
// ==========================================
router.get("/documentos/:id/columnas", async (req, res) => {
  const { id } = req.params;
  let client;
  
  try {
    // A. Buscar referencia en Postgres
    const pgRes = await pool.query("SELECT mongo_ref FROM documentos WHERE id = $1", [id]);
    if (pgRes.rows.length === 0) return res.status(404).json({ error: "Documento no encontrado en SQL" });
    
    const mongoId = pgRes.rows[0].mongo_ref;

    // B. Buscar en Mongo
    client = new MongoClient(MONGO_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    
    // Buscamos en la colección de METADATA ('datasets')
    const dataset = await db.collection("datasets").findOne(
      { _id: new ObjectId(mongoId) },
      { projection: { columns_detected: 1 } }
    );

    if (!dataset) return res.status(404).json({ error: "Metadata no encontrada en Mongo" });

    res.json(dataset.columns_detected || []);

  } catch (error) {
    console.error("Error obteniendo columnas:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (client) await client.close();
  }
});

export default router;