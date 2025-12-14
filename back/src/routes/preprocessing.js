import express from "express";
import axios from "axios";
import pool from "../db/postgres.js";

const router = express.Router();

// URL del microservicio Python (definida en docker-compose)
const PREPROCESSING_URL = "http://preprocessing_service:8005";

// POST /api/preprocessing/procesar
router.post("/procesar", async (req, res) => {
  const { documento_id, config_name, target, drop_cols, task_type } = req.body;

  try {
    // 1. Validaciones básicas
    if (!documento_id || !config_name) {
      return res.status(400).json({ ok: false, msg: "Faltan parámetros obligatorios" });
    }

    // 2. Obtener el ID de Mongo
    const docQuery = await pool.query(
      "SELECT mongo_ref FROM documentos WHERE id = $1", 
      [documento_id]
    );
    
    if (docQuery.rows.length === 0) {
      return res.status(404).json({ ok: false, msg: "Documento no encontrado en SQL" });
    }
    
    const dataset_id = docQuery.rows[0].mongo_ref;

    // 3. Llamar al Microservicio de Python
    const response = await axios.post(`${PREPROCESSING_URL}/process`, {
        dataset_id: dataset_id,
        config_name: config_name,
        target_column: target || null,
        drop_columns: drop_cols || [] 
    });

    if (!response.data.ok) {
        throw new Error(response.data.error || "Error desconocido en microservicio");
    }

    // --- AQUÍ RECIBIMOS EL SIZE ---
    // Asegúrate que tu Python devuelva 'file_size' o 'size_bytes'
    const { processed_id, features_count, rows_count, file_size } = response.data;

    // 4. Guardar en PostgreSQL incluyendo el SIZE
    await pool.query(
        `INSERT INTO datasets_procesados 
        (documento_original_id, nombre_configuracion, target_column, mongo_ref, size, task_type, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [
            documento_id, 
            config_name, 
            target, 
            processed_id, 
            file_size || 0 ,// Si Python no lo manda, guardamos 0 para que no falle
            task_type || 'clustering'
        ]
    );

    // 5. Responder al Frontend
    res.json({
        ok: true,
        msg: "Preprocesamiento completado exitosamente",
        id_procesado: processed_id,
        detalles: {
            filas: rows_count,
            columnas: features_count,
            size: file_size // También se lo devolvemos al front por si acaso
        }
    });

  } catch (error) {
    console.error("Error en orquestador de procesamiento:", error.message);
    const msg = error.response?.data?.detail || error.message;
    res.status(500).json({ ok: false, error: msg });
  }
});

export default router;