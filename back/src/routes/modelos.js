import express from "express";
import axios from "axios";
import pool from "../db/postgres.js";

const router = express.Router();

// ==========================================
// CONFIGURACIÓN DE URLS DE MICROSERVICIOS
// ==========================================
const SERVICES = {
  clustering: "http://dscience-clustering:8007",       
  classification: "http://dscience-clasification:8008", 
  prediction: "http://dscience-prediction:8006",       
  optimization: "http://dscience-optimizacion:8009"    
};

// ==========================================
// FUNCIÓN HELPER
// ==========================================
const proxyStreamingRequest = async (req, res, serviceName, endpoint, modeloTipo) => {
  // 1. Obtenemos los datos.
  // Nota: 'restParams' contiene la configuración (k, epsilon, etc).
  // Ya NO lo guardaremos en SQL, pero lo enviaremos a Python.
  const bodyData = { ...req.body };
  const { dataset_id, documento_id_sql, config_name, ...restParams } = bodyData;

  try {
    let sqlHistoryId = null;

    // 2. REGISTRAR EN POSTGRES (SOLO METADATA RELACIONAL)
    if (documento_id_sql) {
        const query = `
            INSERT INTO entrenamientos 
            (modelo_id, version, documento_id, estado, creado_en)
            VALUES (
                (SELECT id FROM modelos WHERE nombre = $1 LIMIT 1), -- Buscamos ID del modelo
                '1.0',       
                $2,          -- Documento ID
                'iniciado',  
                NOW()
            )
            RETURNING id
        `;

        // ELIMINAMOS EL JSON DE PARÁMETROS DE AQUÍ
        const values = [
            modeloTipo,       // $1
            documento_id_sql  // $2
        ];

        try {
            const sqlRes = await pool.query(query, values);
            if (sqlRes.rows.length > 0) {
                sqlHistoryId = sqlRes.rows[0].id;
                console.log(`[DB] Entrenamiento iniciado ID: ${sqlHistoryId} (${modeloTipo})`);
            }
        } catch (dbError) {
            console.error("[DB Error] Fallo al crear registro SQL:", dbError.message);
        }
    }

    // 3. INYECTAR EL ID SQL EN EL BODY PARA PYTHON
    // Python recibirá 'restParams' (config) + 'sql_history_id'
    // Y Python será el responsable de guardar AMBOS en MongoDB.
    if (sqlHistoryId) {
        bodyData.sql_history_id = sqlHistoryId; 
    }

    // 4. PROXY STREAMING A PYTHON
    const url = `${SERVICES[serviceName]}${endpoint}`;
    
    const response = await axios({
      method: 'post',
      url: url,
      data: bodyData, // Enviamos TODO (Config + IDs)
      responseType: 'stream'
    });

    // 5. RESPONDER AL FRONTEND
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    response.data.pipe(res);

    response.data.on('end', () => res.end());
    response.data.on('error', (err) => {
        console.error(`[Proxy] Error Stream: ${err.message}`);
        res.end();
    });

  } catch (error) {
    console.error(`Error proxying ${serviceName}:`, error.message);
    const errorPayload = JSON.stringify({
        status: "error",
        message: `Error conectando con servicio de IA: ${error.message}`
    });
    if (!res.headersSent) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.write(`data: ${errorPayload}\n\n`);
        res.end();
    } else {
        res.end();
    }
  }
};

// ==========================================
// RUTAS
// ==========================================

router.post("/clustering", async (req, res) => {
    await proxyStreamingRequest(req, res, "clustering", "/api/cluster-stream", "clustering");
});

router.post("/classification", async (req, res) => {
    await proxyStreamingRequest(req, res, "classification", "/api/classify-stream", "classification");
});

router.post("/prediction", async (req, res) => {
    await proxyStreamingRequest(req, res, "prediction", "/api/train-stream", "prediction");
});

router.post("/optimization", async (req, res) => {
    await proxyStreamingRequest(req, res, "optimization", "/api/optimize-stream", "optimization");
});

export default router;