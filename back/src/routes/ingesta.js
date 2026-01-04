import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import pool from "../db/postgres.js";
import { MongoClient, ObjectId } from "mongodb"; 

const router = express.Router();

// Configuración
const upload = multer({ storage: multer.memoryStorage() });
const INGESTION_SERVICE_URL = "http://ingestion_service:8000";
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";
const DB_NAME = "dscience_db"; 

// ==========================================
// 1. POST /api/ingesta/upload
// Subir archivo al microservicio de ingesta
// ==========================================
router.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, msg: "No se envió ningún archivo" });
  }

  // 2. Obtener el ID del usuario 
  const { usuario_id } = req.body; 
  

  if (!usuario_id) {
     return res.status(400).json({ ok: false, msg: "Falta el ID del usuario (owner_id)" });
  }

  try {
    // 3. Enviar al microservicio de ingesta 
    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    const response = await axios.post(`${INGESTION_SERVICE_URL}/ingest`, formData, {
      headers: { ...formData.getHeaders() },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error || "Error en microservicio de ingesta");
    }

    const { mongo_id, rows } = response.data;

    // 4. GUARDAR EN POSTGRES
    const pgResult = await pool.query(
      `INSERT INTO documentos (titulo, owner_id, mongo_ref, size, creado_en) 
       VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
      [
        req.file.originalname,  
        usuario_id,             
        mongo_id,               
        req.file.size           
      ]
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
      "SELECT id, titulo, size, creado_en FROM documentos ORDER BY creado_en DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener documentos" });
  }
});

router.get("/documentosprocesados", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, documento_original_id, nombre_configuracion, mongo_ref, task_type, size, target_column, created_at FROM datasets_procesados ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener documentos procesados" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [totalDocsRes, totalProcRes] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM documentos"),
      pool.query("SELECT COUNT(*) FROM datasets_procesados")
    ]);

    const procesados = parseInt(totalProcRes.rows[0].count, 10);
    const pendientes = parseInt(totalDocsRes.rows[0].count, 10);
    const total  = procesados + pendientes;
    res.json({
      ok: true,
      stats: {
        total,
        procesados,
        pendientes
      }
    });

  } catch (error) {
    console.error("Error obteniendo estadísticas:", error);
    res.status(500).json({ ok: false, error: "Error de servidor" });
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


// ==========================================
// 4. GET /api/ingesta/documentos/:id/preview
// Obtener datos crudos originales desde Mongo (para visualizar texto real)
// ==========================================
router.get("/documentos/:id/preview", async (req, res) => {
  const { id } = req.params;
  const LIMIT = 50; // Límite de seguridad para no explotar el front
  let client;

  try {
    // A. Buscar referencia en Postgres
    const pgRes = await pool.query("SELECT mongo_ref FROM documentos WHERE id = $1", [id]);
    
    // Si no está en documentos, buscar en datasets_procesados (por si usas el ID del dataset procesado)
    let mongoId;
    if (pgRes.rows.length > 0) {
      mongoId = pgRes.rows[0].mongo_ref;
    } else {
      const pgProcRes = await pool.query("SELECT mongo_ref FROM datasets_procesados WHERE id = $1", [id]);
      if (pgProcRes.rows.length === 0) return res.status(404).json({ error: "Documento no encontrado" });
      mongoId = pgProcRes.rows[0].mongo_ref;
    }

    // B. Conectar a Mongo y buscar los datos crudos (Hijos)
    client = new MongoClient(MONGO_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    
    // Buscamos en raw_data usando el dataset_id (que es el mongo_ref)
    // Importante: Asumimos que el orden de inserción se mantiene para calzar con los clusters
    const rawData = await db.collection("raw_data")
      .find({ dataset_id: new ObjectId(mongoId) })
      .limit(LIMIT)
      .project({ _id: 0, dataset_id: 0 }) // Excluir IDs internos para limpiar la vista
      .toArray();

    res.json(rawData);

  } catch (error) {
    console.error("Error obteniendo preview de datos:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (client) await client.close();
  }
});

export default router;