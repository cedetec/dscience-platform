import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import pool from "../db/postgres.js";

const router = express.Router();

// Configuración de Multer (Almacenamiento en memoria temporal)
const upload = multer({ storage: multer.memoryStorage() });

// URL del microservicio (nombre definido en docker-compose)
const INGESTION_SERVICE_URL = "http://ingestion_service:8000";

// POST /api/ingesta/upload
router.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, msg: "No se envió ningún archivo" });
  }

  const { usuario_id } = req.body; // Enviado desde el front

  try {
    // 1. Preparar el archivo para enviarlo a Python
    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    // 2. Enviar al Microservicio de Ingesta (Python)
    const response = await axios.post(`${INGESTION_SERVICE_URL}/ingest`, formData, {
      headers: {
        ...formData.getHeaders(), // Importante para multipart
      },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error || "Error en microservicio de ingesta");
    }

    const { mongo_id, rows } = response.data;

    // 3. Guardar Metadatos en PostgreSQL (Tabla 'documentos')
    // Usamos el ID que nos devolvió Python (mongo_id)
    const pgResult = await pool.query(
      `INSERT INTO documentos (titulo, owner_id, mongo_ref, creado_en) 
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [req.file.originalname, usuario_id, mongo_id]
    );

    // 4. Responder al Frontend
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

export default router;