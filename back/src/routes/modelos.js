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
  classification: "http://dscience-clasification:8008", 
  prediction: "http://dscience-prediction:8006",       
  inferencia: "http://dscience-inferencia:8010"    
};

const INFERENCE_ENDPOINTS = {
  classification: "/predict/classification",
  clustering: "/predict/clustering",
  prediction: "/predict/prediction"
};

// ==========================================
// 1. HELPER PARA STREAMING 
// ==========================================
const proxyStreamingRequest = async (req, res, serviceName, endpoint, modeloTipo) => {
  const bodyData = { ...req.body };
  const { documento_id_sql } = bodyData;

  try {
    const url = `${SERVICES[serviceName]}${endpoint}`;
    
    const response = await axios({
      method: 'post',
      url: url,
      data: bodyData,
      responseType: 'stream'
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    response.data.pipe(res);

    response.data.on('end', () => res.end());
    response.data.on('error', (err) => {
        res.end();
    });

  } catch (error) {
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
// 2. ENDPOINT DE GUARDADO 
// ==========================================
router.post("/guardar", async (req, res) => {
  const { task_type, nombreModelo, datasetId, config, clusterNames } = req.body;

  if (!SERVICES[task_type]) {
    return res.status(400).json({ ok: false, msg: "Tipo de tarea no válido" });
  }

  let runId = null;
  const requestPayload = { task_type, nombreModelo, datasetId, config, clusterNames };

  try {
    const runIns = await pool.query(
      `
      INSERT INTO training_runs (
        algoritmo, status, started_at,
        dataset_name, dataset_path,
        hyperparams, request_payload,
        created_by
      )
      VALUES (
        $1, 'RUNNING', NOW(),
        $2, $3,
        $4::jsonb, $5::jsonb,
        $6
      )
      RETURNING run_id
      `,
      [
        task_type,
        null,                          
        String(datasetId ?? ""),        
        JSON.stringify(config ?? {}),
        JSON.stringify(requestPayload),
        null,                           
      ]
    );
    runId = runIns.rows[0].run_id;
  } catch (e) {
    console.error("No se pudo crear training_run:", e.message);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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

    const serviceUrl = SERVICES[task_type];
    const pyResponse = await axios.post(`${serviceUrl}/save_model`, {
      datasetId,
      config,
      cluster_names: clusterNames,
      sql_history_id: runId, 
    });

    if (!pyResponse.data.ok) {
      throw new Error(pyResponse.data.error || "Error al guardar en el microservicio de IA");
    }

    const { modelo_uri, mongo_ref, metrics, dataset_summary, duration_sec } = pyResponse.data;
    const durationSecInt = duration_sec == null ? null : Math.round(Number(duration_sec));

    const versionStr = `v.${Date.now()}`;
    const insertSql = `
      INSERT INTO versiones_modelos (modelo_id, version, modelo_uri, mongo_ref, created_at)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING *
    `;
    const versionResult = await client.query(insertSql, [
      modeloId, versionStr, modelo_uri, mongo_ref
    ]);

    await client.query("COMMIT");

    if (runId) {
      await pool.query(
        `
        UPDATE training_runs
        SET status='SUCCESS',
            ended_at=NOW(),
            duration_sec = COALESCE($2, EXTRACT(EPOCH FROM (NOW()-started_at))::int),
            version_id=$3,
            metrics=$4::jsonb,
            dataset_name = COALESCE($5, dataset_name),
            dataset_path = COALESCE($6, dataset_path),
            n_rows=$7,
            n_features=$8,
            target_column=$9,
            error_message=NULL
        WHERE run_id=$1
        `,
        [
          runId,
          durationSecInt,
          versionResult.rows[0].id,            
          JSON.stringify(metrics ?? {}),
          dataset_summary?.dataset_name ?? null,
          String(datasetId ?? ""),
          dataset_summary?.n_rows ?? null,
          dataset_summary?.n_features ?? null,
          dataset_summary?.target_column ?? null,
        ]
      );
    }
    res.json({
      ok: true,
      msg: "Modelo guardado y listo para inferencia",
      version: versionResult.rows[0],
      run_id: runId,
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (runId) {
      await pool.query(
        `
        UPDATE training_runs
        SET status='FAILED',
            ended_at=NOW(),
            error_message=$2
        WHERE run_id=$1
        `,
        [runId, error.message]
      );
    }

    res.status(500).json({ ok: false, error: error.message, run_id: runId });
  } finally {
    client.release();
  }
});

// ==========================================
// 3. LISTAR MODELOS DISPONIBLES
// ==========================================
router.get("/disponibles", async (req, res) => {
    const { tipo } = req.query; 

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
        
        if (tipo) {
            sql += ` WHERE m.tipo_problema = $1`;
            params.push(tipo);
        }

        sql += ` ORDER BY v.created_at DESC`;

        const result = await pool.query(sql, params);
        res.json(result.rows);

    } catch (error) {
        res.status(500).json({ error: "Error al obtener modelos" });
    }
});

// ==========================================
// 4. ESTADÍSTICAS DE MODELOS 
// ==========================================
router.get("/stats", async (req, res) => {
    try {
        const result = await pool.query("SELECT COUNT(*) FROM versiones_modelos");
        const count = parseInt(result.rows[0].count, 10);
        
        res.json({ 
            ok: true, 
            stats: { total: count }
        });
    } catch (error) {
        console.error("Error al obtener stats de modelos:", error);
        res.status(500).json({ ok: false, error: "Error interno del servidor" });
    }
});
// ==========================================
// 5. INFERENCIA 
// ==========================================
router.post("/inferir", upload.single("file"), async (req, res) => {
    const { version_id } = req.body;
    const usuario_id = req.body.usuario_id || req.headers['x-usuario-id'];

    if (!req.file || !version_id) {
        return res.status(400).json({ msg: "Falta archivo o ID de modelo" });
    }

    try {
        const sqlRes = await pool.query(
            `SELECT v.modelo_uri, v.mongo_ref, m.tipo_problema 
             FROM versiones_modelos v 
             JOIN modelos m ON v.modelo_id = m.id
             WHERE v.id = $1`, 
            [version_id]
        );

        if (sqlRes.rows.length === 0) return res.status(404).json({ msg: "Modelo no encontrado" });
        
        const { modelo_uri, mongo_ref, tipo_problema } = sqlRes.rows[0];

        if (!SERVICES[tipo_problema]) {
            return res.status(400).json({ msg: `Servicio no configurado para ${tipo_problema}` });
        }
        
        const inferenceEndpoint = INFERENCE_ENDPOINTS[tipo_problema];
        const pyUrl = `${SERVICES.inferencia}${inferenceEndpoint}`;
        
        const formData = new FormData();
        formData.append("file", req.file.buffer, req.file.originalname);
        
        const pyRes = await axios.post(pyUrl, formData, {
            headers: { 
                ...formData.getHeaders(),
                "x-model-path": modelo_uri, 
                "x-mongo-ref": mongo_ref
            }
        });
  
        const idUsuario = usuario_id ? parseInt(usuario_id) : 1;
        const mongoDetailRef = pyRes.data.mongo_id || null; 
        await pool.query(
            `INSERT INTO inferencias (version_modelo_id, usuario_id, mongo_detail_ref, created_at)
             VALUES ($1, $2, $3, NOW())`,
            [version_id, idUsuario, mongoDetailRef]
        );

        res.json(pyRes.data);

} catch (error) {
    console.error("--- ERROR EN /INFERIR ---");
    console.error(error.message);
    
    // Si el error viene de Axios (microservicio Python)
    if (error.response) {
        console.error("Respuesta de Python:", error.response.data);
        return res.status(500).json({ 
            msg: "Error en el microservicio de IA", 
            detalle: error.response.data 
        });
    }

    // Si es otro error (ej. Postgres)
    res.status(500).json({ 
        msg: "Error interno del servidor Node", 
        error: error.message 
    });
}
});
// ==========================================
// 6. Historial
// ==========================================
router.get("/training-runs", async (req, res) => {
  const { algoritmo = "all", status = "all", from, to, q, limit = 50, offset = 0 } = req.query;

  const filtros = [];
  const params = [];

  if (algoritmo !== "all") {
    params.push(algoritmo);
    filtros.push(`tr.algoritmo = $${params.length}`);
  }
  
  if (status !== "all") {
    params.push(String(status).toUpperCase());
    filtros.push(`tr.status = $${params.length}`);
  }

  if (from) {
    params.push(from);
    filtros.push(`tr.started_at >= $${params.length}::timestamptz`);
  }

  if (to) {
    params.push(to);
    filtros.push(`tr.started_at <= $${params.length}::timestamptz`);
  }

  if (q) {
    params.push(`%${String(q).toLowerCase()}%`);
    filtros.push(`(
      lower(coalesce(m.nombre,'')) LIKE $${params.length}
      OR lower(coalesce(vm.version,'')) LIKE $${params.length}
      OR tr.run_id::text LIKE $${params.length}
    )`);
  }

  const where = filtros.length ? `WHERE ${filtros.join(" AND ")}` : "";

  params.push(Number(limit));
  params.push(Number(offset));

  const sql = `
    SELECT
      tr.run_id,
      tr.version_id,
      tr.algoritmo,
      tr.status,
      tr.created_at,
      tr.started_at,
      tr.ended_at,
      tr.duration_sec,
      tr.dataset_name,
      tr.dataset_path,
      tr.n_rows,
      tr.n_features,
      tr.target_column,
      tr.hyperparams,
      tr.metrics,
      tr.request_payload,
      tr.error_message,
      tr.created_by,

      vm.version,
      m.nombre AS nombre_modelo
    FROM training_runs tr
    LEFT JOIN versiones_modelos vm ON vm.id = tr.version_id
    LEFT JOIN modelos m ON m.id = vm.modelo_id
    ${where}
    ORDER BY tr.started_at DESC NULLS LAST, tr.created_at DESC
    LIMIT $${params.length - 1} OFFSET $${params.length};
  `;

  try {
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Error listando training_runs" });
  }
});
// ==========================================
// 7. HISTORIAL DE INFERENCIAS
// ==========================================
router.get("/inferencias", async (req, res) => {


    const usuario_id = parseInt(req.query.usuario_id || req.headers['x-usuario-id']);
    const rol_id = parseInt(req.query.rol_id || req.headers['x-rol-id']);
    
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    if (!usuario_id || !rol_id) {
        return res.status(401).json({ msg: "Falta identificación de usuario (usuario_id, rol_id)" });
    }

    // Consulta base haciendo JOIN con tablas relevantes
    let sql = `
        SELECT 
            i.id AS inferencia_id,
            i.created_at,
            i.mongo_detail_ref,
            u.nombre AS nombre_usuario,
            u.email AS email_usuario,
            m.nombre AS nombre_modelo,
            m.tipo_problema,
            vm.version
        FROM inferencias i
        JOIN usuario u ON i.usuario_id = u.id
        JOIN versiones_modelos vm ON i.version_modelo_id = vm.id
        JOIN modelos m ON vm.modelo_id = m.id
    `;

    const params = [];
    let paramCount = 1;


    if (rol_id !== 1) {
        sql += ` WHERE i.usuario_id = $${paramCount}`;
        params.push(usuario_id);
        paramCount++;
    }

    // Ordenamiento y Paginación
    sql += ` ORDER BY i.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    try {
        const { rows } = await pool.query(sql, params);
        res.json(rows);
    } catch (error) {
        console.error("Error obteniendo historial de inferencias:", error);
        res.status(500).json({ msg: "Error al obtener el historial de inferencias" });
    }
});
// ==========================================
// 8. OBTENER DETALLE DE UNA INFERENCIA
// ==========================================
router.get("/inferencias/:id/detalle", async (req, res) => {
    const inferenciaId = req.params.id;
    const usuario_id = parseInt(req.query.usuario_id || req.headers['x-usuario-id']);
    const rol_id = parseInt(req.query.rol_id || req.headers['x-rol-id']);

    if (!usuario_id || !rol_id) {
        return res.status(401).json({ msg: "Falta identificación de usuario" });
    }

    try {
        // 1. Buscar la inferencia en PostgreSQL para ver de quién es y cuál es su ID de Mongo
        const sql = `SELECT mongo_detail_ref, usuario_id FROM inferencias WHERE id = $1`;
        const { rows } = await pool.query(sql, [inferenciaId]);

        if (rows.length === 0) {
            return res.status(404).json({ msg: "Inferencia no encontrada en el historial" });
        }
        
        const inferencia = rows[0];

        // 2. Lógica de seguridad: Si no es admin (rol 1) y no es el dueño, denegar acceso
        if (rol_id !== 1 && inferencia.usuario_id !== usuario_id) {
            return res.status(403).json({ msg: "No tienes permiso para ver el detalle de esta inferencia" });
        }

        if (!inferencia.mongo_detail_ref) {
            return res.status(404).json({ msg: "Esta inferencia no tiene un dataset detallado guardado" });
        }

        // 3. Solicitar los datos a Python
        const pyUrl = `${SERVICES.inferencia}/api/inference-detail/${inferencia.mongo_detail_ref}`;
        const pyRes = await axios.get(pyUrl);

        res.json(pyRes.data);

    } catch (error) {
        console.error("Error obteniendo detalle de inferencia:", error.message);
        // Rescatar el error específico de Python si existe
        const errorMsg = error.response?.data?.detail || "Error interno al obtener el detalle del microservicio";
        res.status(500).json({ msg: errorMsg });
    }
});

router.get("/training-runs/:run_id", async (req, res) => {
  const { run_id } = req.params;

  const sql = `
    SELECT
      tr.*,
      vm.version,
      m.nombre AS nombre_modelo
    FROM training_runs tr
    LEFT JOIN versiones_modelos vm ON vm.id = tr.version_id
    LEFT JOIN modelos m ON m.id = vm.modelo_id
    WHERE tr.run_id = $1
  `;

  try {
    const { rows } = await pool.query(sql, [run_id]);
    if (!rows.length) return res.status(404).json({ msg: "Run no encontrado" });
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Error leyendo training_run" });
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


export default router;