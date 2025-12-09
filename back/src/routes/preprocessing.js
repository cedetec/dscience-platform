import express from "express";
import axios from "axios";
import pool from "../db/postgres.js";

const router = express.Router();

// URL del microservicio Python (definida en docker-compose)
const PREPROCESSING_URL = "http://preprocessing_service:8005";

// POST /api/preprocessing/procesar
router.post("/procesar", async (req, res) => {
  const { documento_id, config_name, target, drop_cols } = req.body;

  try {
    // 1. Validaciones básicas
    if (!documento_id || !config_name) {
      return res.status(400).json({ ok: false, msg: "Faltan parámetros obligatorios (ID o nombre configuración)" });
    }

    // 2. Obtener el ID de Mongo (dataset_id) desde PostgreSQL
    const docQuery = await pool.query(
      "SELECT mongo_ref FROM documentos WHERE id = $1", 
      [documento_id]
    );
    
    if (docQuery.rows.length === 0) {
      return res.status(404).json({ ok: false, msg: "Documento no encontrado en SQL" });
    }
    
    const dataset_id = docQuery.rows[0].mongo_ref;

    // 3. Llamar al Microservicio de Python
    // Le pasamos el ID del padre (dataset_id) para que él busque a los hijos en Mongo
    const response = await axios.post(`${PREPROCESSING_URL}/process`, {
        dataset_id: dataset_id,
        config_name: config_name,
        target_column: target || null,
        drop_columns: drop_cols || [] 
    });

    if (!response.data.ok) {
        throw new Error(response.data.error || "Error desconocido en microservicio");
    }

    const { processed_id, features_count, rows_count } = response.data;

    // 4. Guardar la referencia del resultado en PostgreSQL
    await pool.query(
        `INSERT INTO datasets_procesados 
        (documento_original_id, nombre_configuracion, target_column, mongo_ref, created_at)
        VALUES ($1, $2, $3, $4, NOW())`,
        [documento_id, config_name, target, processed_id]
    );

    // 5. Responder al Frontend
    res.json({
        ok: true,
        msg: "Preprocesamiento completado exitosamente",
        id_procesado: processed_id,
        detalles: {
            filas: rows_count,
            columnas: features_count
        }
    });

  } catch (error) {
    console.error("Error en orquestador de procesamiento:", error.message);
    // Si axios falla, intentamos leer el error que devolvió Python
    const msg = error.response?.data?.detail || error.message;
    res.status(500).json({ ok: false, error: msg });
  }
});

export default router;