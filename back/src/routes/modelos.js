import express from "express";
import axios from "axios";
import pool from "../db/postgres.js";
import multer from "multer"; 
import FormData from "form-data"
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// ==========================================
// CONFIGURACIÓN DE URLS DE MICROSERVICIOS
// ==========================================
const SERVICES = {
  clustering: "http://dscience-clustering:8007",       
  classification: "http://dscience-clasification:8008", // Ojo con el typo "clasification" si es intencional
  prediction: "http://dscience-prediction:8006",       
  optimization: "http://dscience-optimizacion:8009"    
};

// ==========================================
// 1. HELPER PARA STREAMING (SOLO VISUALIZACIÓN)
// ==========================================
// Este helper ahora es "tonto": solo pasa datos de A a B sin tocar la base de datos SQL.
const proxyStreamingRequest = async (req, res, serviceName, endpoint, modeloTipo) => {
  const bodyData = { ...req.body };
  // Extraemos datos que no necesita Python si es necesario, o enviamos todo.
  const { documento_id_sql } = bodyData;

  try {
    console.log(`[Stream] Iniciando ${modeloTipo} para doc SQL: ${documento_id_sql} (Solo visualización)`);

    // 1. NO GUARDAMOS EN SQL AQUÍ. 
    // La persistencia ocurre solo en /guardar cuando el usuario está feliz con el resultado.

    // 2. PROXY DIRECTO A PYTHON
    const url = `${SERVICES[serviceName]}${endpoint}`;
    
    const response = await axios({
      method: 'post',
      url: url,
      data: bodyData,
      responseType: 'stream'
    });

    // 3. RESPONDER AL FRONTEND (Server-Sent Events)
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
// 2. ENDPOINT DE GUARDADO (PERSISTENCIA OFICIAL)
// ==========================================
// Este endpoint es el ÚNICO que escribe en 'modelos' y 'versiones_modelos'
router.post("/guardar", async (req, res) => {
  const { 
    task_type,      // 'clustering', 'classification', etc.
    nombreModelo,   // Nombre amigable (Padre)
    datasetId,      // ID del dataset usado
    config,         // Hyperparámetros
    clusterNames    // Mapeo de etiquetas
  } = req.body;

  if (!SERVICES[task_type]) {
    return res.status(400).json({ ok: false, msg: "Tipo de tarea no válido" });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN'); 

    // A. GESTIÓN DEL MODELO PADRE
    let modeloRes = await client.query(
      "SELECT id FROM modelos WHERE nombre = $1", 
      [nombreModelo]
    );

    let modeloId;
    if (modeloRes.rows.length > 0) {
      modeloId = modeloRes.rows[0].id;
    } else {
      const nuevoModelo = await client.query(
        "INSERT INTO modelos (nombre, tipo_problema) VALUES ($1, $2) RETURNING id",
        [nombreModelo, task_type]
      );
      modeloId = nuevoModelo.rows[0].id;
    }

    // B. COMUNICACIÓN CON MICROSERVICIO (Guardado real)
    const serviceUrl = SERVICES[task_type];
    const pyResponse = await axios.post(`${serviceUrl}/save_model`, {
      datasetId,
      config,
      cluster_names: clusterNames 
    });

    if (!pyResponse.data.ok) {
      throw new Error(pyResponse.data.error || "Error al guardar en el microservicio de IA");
    }

    const { modelo_uri, mongo_ref } = pyResponse.data;

    // C. INSERTAR VERSIÓN EN POSTGRES
    const versionStr = `v.${Date.now()}`; 

    const insertSql = `
      INSERT INTO versiones_modelos 
      (modelo_id, version, modelo_uri, mongo_ref, created_at)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING *
    `;

    const versionResult = await client.query(insertSql, [
      modeloId,
      versionStr,
      modelo_uri, 
      mongo_ref   
    ]);

    await client.query('COMMIT'); 

    res.json({
      ok: true,
      msg: "Modelo guardado y listo para inferencia",
      version: versionResult.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK'); 
    console.error(`Error guardando modelo (${task_type}):`, error.message);
    res.status(500).json({ ok: false, error: error.message });
  } finally {
    client.release();
  }
});

// ==========================================
// 3. LISTAR MODELOS DISPONIBLES
// ==========================================
router.get("/disponibles", async (req, res) => {
    const { tipo } = req.query; // Ej: ?tipo=clustering

    try {
        let sql = `
            SELECT 
                v.id, 
                m.nombre as nombre_modelo, 
                v.version, 
                m.tipo_problema as algoritmo, -- Mapeamos para el front
                v.created_at
            FROM versiones_modelos v
            JOIN modelos m ON v.modelo_id = m.id
        `;
        
        const params = [];
        
        // Filtramos por tipo si viene en la query (clustering, prediction, etc)
        if (tipo) {
            sql += ` WHERE m.tipo_problema = $1`;
            params.push(tipo);
        }

        sql += ` ORDER BY v.created_at DESC`;

        const result = await pool.query(sql, params);
        res.json(result.rows);

    } catch (error) {
        console.error("Error listando modelos:", error);
        res.status(500).json({ error: "Error al obtener modelos" });
    }
});

// ==========================================
// 4. INFERENCIA 
// ==========================================
router.post("/inferir", upload.single("file"), async (req, res) => {
    const { version_id } = req.body;

    if (!req.file || !version_id) {
        return res.status(400).json({ msg: "Falta archivo o ID de modelo" });
    }

    try {
        // A. Obtener datos del modelo desde Postgres
        const sqlRes = await pool.query(
            `SELECT v.modelo_uri, v.mongo_ref, m.tipo_problema 
             FROM versiones_modelos v 
             JOIN modelos m ON v.modelo_id = m.id
             WHERE v.id = $1`, 
            [version_id]
        );

        if (sqlRes.rows.length === 0) return res.status(404).json({ msg: "Modelo no encontrado" });
        
        const { modelo_uri, mongo_ref, tipo_problema } = sqlRes.rows[0];

        // B. Determinar a qué servicio llamar
        if (!SERVICES[tipo_problema]) {
            return res.status(400).json({ msg: `Servicio no configurado para ${tipo_problema}` });
        }
        const pyUrl = `${SERVICES[tipo_problema]}/predict`;

        // C. Preparar FormData para enviar a Python
        const formData = new FormData();
        formData.append("file", req.file.buffer, req.file.originalname);
        
        // D. Enviar a Python (pasando rutas en Headers)
        const pyRes = await axios.post(pyUrl, formData, {
            headers: { 
                ...formData.getHeaders(),
                "x-model-path": modelo_uri, 
                "x-mongo-ref": mongo_ref
            }
        });

        res.json(pyRes.data);

    } catch (error) {
        console.error("Error en inferencia:", error.message);
        res.status(500).json({ msg: "Error procesando inferencia en el servidor" });
    }
});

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