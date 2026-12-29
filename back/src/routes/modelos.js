import express from "express";
import { requireAuth, requireRole } from "./middlewares/auth.js";
import axios from "axios";
import pool from "../db/postgres.js";
import multer from "multer"; 
import FormData from "form-data"
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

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

const proxyStreamingRequest = async (req, res, serviceName, endpoint, modeloTipo) => {
  const bodyData = { ...req.body, owner_id: String(req.user.sub) };
  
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

const NOTE_LIMIT = 1000;

function normalizeNote(value) {
  if (value == null) return "";
  if (typeof value !== "string" || value.length > NOTE_LIMIT) return null;
  return value.trim();
}

router.post("/guardar", requireAuth, requireRole(1, 2), async (req, res) => {
  const { task_type, nombreModelo, datasetId, config, clusterNames, model_id } = req.body;
  const idCreador = req.user.sub;
  const changes = normalizeNote(req.body.version_changes);
  const reason = normalizeNote(req.body.version_reason);

  if (!["classification", "prediction", "clustering"].includes(task_type)) {
    return res.status(400).json({ ok: false, msg: "Tipo de tarea no válido" });
  }
  if (!/^[0-9a-f]{32}$/.test(req.body.training_id || "")) {
    return res.status(400).json({ ok: false, msg: "Vuelve a entrenar antes de guardar la versión." });
  }
  if (!changes || !reason) {
    return res.status(400).json({ msg: "Indica qué cambió y por qué. Cada campo admite hasta 1000 caracteres." });
  }

  if (model_id != null && (!Number.isInteger(Number(model_id)) || Number(model_id) < 1 || Number(model_id) > 2147483647)) {
    return res.status(400).json({ msg: "Selecciona un modelo válido." });
  }
  if (!String(nombreModelo || "").trim()) return res.status(400).json({ msg: "Indica el nombre del modelo." });
  if (model_id != null) {
    try {
      const { rows } = await pool.query(
        "SELECT id FROM modelos WHERE id = $1 AND tipo_problema = $2", [model_id, task_type]
      );
      if (!rows.length) return res.status(404).json({ msg: "No se encontró el modelo seleccionado para esta tarea." });
    } catch (error) {
      console.error("No se pudo consultar el modelo:", error.message);
      return res.status(500).json({ msg: "No se pudo consultar el modelo. Intenta de nuevo." });
    }
  }

  let runId = null;
  const requestPayload = { task_type, nombreModelo, datasetId, config, clusterNames, model_id };

  try {
    const runIns = await pool.query(
      `
      INSERT INTO training_runs (
        algoritmo, status, started_at,
        dataset_name, dataset_path,
        hyperparams, request_payload,
        created_by, version_changes, version_reason
      )
      VALUES (
        $1, 'RUNNING', NOW(),
        $2, $3,
        $4::jsonb, $5::jsonb,
        $6, $7, $8
      )
      RETURNING run_id
      `,
      [
        task_type,
        null,                          
        String(datasetId ?? ""),        
        JSON.stringify(config ?? {}),
        JSON.stringify(requestPayload),
        idCreador, changes, reason
      ]
    );
    runId = runIns.rows[0].run_id;
  } catch (e) {
    console.error("No se pudo crear training_run:", e.message);
    return res.status(500).json({ msg: "No se pudo registrar el entrenamiento. Intenta de nuevo." });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let modeloId = model_id != null ? Number(model_id) : null;
    if (modeloId == null) {
      // Serialize legacy name-based saves so simultaneous first versions share the parent.
      const modelName = String(nombreModelo || "").trim();
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))", [task_type, modelName]);
      const existing = await client.query(
        "SELECT id FROM modelos WHERE nombre = $1 AND tipo_problema = $2 ORDER BY id LIMIT 1",
        [modelName, task_type]
      );
      if (existing.rows.length) {
        modeloId = existing.rows[0].id;
      } else {
        const created = await client.query(
          "INSERT INTO modelos (nombre, tipo_problema, owner_id) VALUES ($1, $2, $3) RETURNING id",
          [modelName, task_type, idCreador]
        );
        modeloId = created.rows[0].id;
      }
    }

    const serviceUrl = SERVICES[task_type];
    const pyResponse = await axios.post(`${serviceUrl}/save_model`, {
      datasetId,
      config,
      cluster_names: clusterNames,
      training_id: req.body.training_id,
      owner_id: String(req.user.sub),
      sql_history_id: runId, 
    });

    if (!pyResponse.data.ok) {
      throw new Error(pyResponse.data.error || "Error al guardar en el microservicio de IA");
    }

    const { modelo_uri, mongo_ref, metrics, dataset_summary, duration_sec } = pyResponse.data;
    const durationSeconds = Number.isFinite(duration_sec) ? duration_sec : null;

    const sequence = await client.query(
      "UPDATE modelos SET version_counter = version_counter + 1 WHERE id = $1 RETURNING version_counter",
      [modeloId]
    );
    const number = sequence.rows[0].version_counter;
    const versionResult = await client.query(
      `INSERT INTO versiones_modelos (modelo_id, version, version_number, modelo_uri, mongo_ref, created_at)
       VALUES ($1, $2, $3, $4, $5, statement_timestamp()) RETURNING *`,
      [modeloId, `v${number}`, number, modelo_uri, mongo_ref]
    );

    if (runId) {
      await client.query(
        `
        UPDATE training_runs
        SET status='SUCCESS',
        ended_at=NOW(),
        duration_sec = COALESCE($2, EXTRACT(EPOCH FROM (NOW()-started_at))),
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
          durationSeconds,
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
    await client.query("COMMIT");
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
router.get("/disponibles", requireAuth, async (req, res) => {
    const { tipo } = req.query; 

    try {
        let sql = `
            SELECT 
                v.id,
                v.modelo_id,
                m.nombre as nombre_modelo, 
                v.version, 
                m.tipo_problema as algoritmo,
                v.created_at
            FROM versiones_modelos v
            JOIN modelos m ON v.modelo_id = m.id
        `;
        
        const params = [];
        
        if (tipo) {
            sql += ` WHERE m.tipo_problema = $1`;
            params.push(tipo);
        }

        sql += ` ORDER BY v.created_at DESC NULLS LAST, v.id DESC`;

        const result = await pool.query(sql, params);
        res.json(result.rows);

    } catch (error) {
        res.status(500).json({ error: "Error al obtener modelos" });
    }
});

router.get("/stats", requireAuth, async (req, res) => {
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

router.post("/inferir", requireAuth, upload.single("file"), async (req, res) => {
    const { version_id } = req.body;
    const usuario_id = req.user.sub;
    const note = normalizeNote(req.body.execution_note);
    if (note === null) return res.status(400).json({ msg: "La nota admite hasta 1000 caracteres." });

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
  
        const mongoDetailRef = pyRes.data.mongo_id || null; 
        await pool.query(
            `INSERT INTO inferencias (version_modelo_id, usuario_id, mongo_detail_ref, created_at, execution_note)
             VALUES ($1, $2, $3, NOW(), $4)`,
            [version_id, usuario_id, mongoDetailRef, note || null]
        );

        res.json(pyRes.data);

} catch (error) {
    console.error("--- ERROR EN /INFERIR ---");
    console.error(error.message);
    
    if (error.response) {
        console.error("Respuesta de Python:", error.response.data);
        return res.status(500).json({ 
            msg: "Error en el microservicio de IA", 
            detalle: error.response.data 
        });
    }

    res.status(500).json({ 
        msg: "Error interno del servidor Node", 
        error: error.message 
    });
}
});

router.get("/training-runs", requireAuth, requireRole(1, 2), async (req, res) => {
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
      OR lower(coalesce(vm.legacy_version,'')) LIKE $${params.length}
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
      tr.metrics - 'scatter_data' AS metrics,
      tr.request_payload,
      tr.error_message,
      tr.version_changes,
      tr.version_reason,
      tr.created_by,
      u.nombre AS creador_nombre,
      u.email AS creador_email,
      vm.version,
      m.nombre AS nombre_modelo
    FROM training_runs tr
    LEFT JOIN versiones_modelos vm ON vm.id = tr.version_id
    LEFT JOIN modelos m ON m.id = vm.modelo_id
    LEFT JOIN usuario u ON u.id::TEXT = tr.created_by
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

router.get("/inferencias", requireAuth, async (req, res) => {
    const usuario_id = Number(req.user.sub);
    const rol_id = Number(req.user.rol_id);
    
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    if (!usuario_id || !rol_id) {
        return res.status(401).json({ msg: "Falta identificación de usuario (usuario_id, rol_id)" });
    }

    let sql = `
        SELECT 
            i.id AS inferencia_id,
            i.created_at,
            i.mongo_detail_ref,
            i.execution_note,
            i.usuario_id,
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

router.get("/inferencias/:id/detalle", requireAuth, async (req, res) => {
    const inferenciaId = req.params.id;
    const usuario_id = Number(req.user.sub);
    const rol_id = Number(req.user.rol_id);

    if (!usuario_id || !rol_id) {
        return res.status(401).json({ msg: "Falta identificación de usuario" });
    }

    try {
        const sql = `SELECT mongo_detail_ref, usuario_id FROM inferencias WHERE id = $1`;
        const { rows } = await pool.query(sql, [inferenciaId]);

        if (rows.length === 0) {
            return res.status(404).json({ msg: "Inferencia no encontrada en el historial" });
        }
        
        const inferencia = rows[0];

        if (rol_id !== 1 && inferencia.usuario_id !== usuario_id) {
            return res.status(403).json({ msg: "No tienes permiso para ver el detalle de esta inferencia" });
        }

        if (!inferencia.mongo_detail_ref) {
            return res.status(404).json({ msg: "Esta inferencia no tiene un dataset detallado guardado" });
        }

        const pyUrl = `${SERVICES.inferencia}/api/inference-detail/${inferencia.mongo_detail_ref}`;
        const pyRes = await axios.get(pyUrl);

        res.json(pyRes.data);

    } catch (error) {
        console.error("Error obteniendo detalle de inferencia:", error.message);
        const errorMsg = error.response?.data?.detail || "Error interno al obtener el detalle del microservicio";
        res.status(500).json({ msg: errorMsg });
    }
});

router.patch("/inferencias/:id/nota", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const note = normalizeNote(req.body?.execution_note);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 || note === null || !Object.hasOwn(req.body || {}, "execution_note")) {
    return res.status(400).json({ msg: "Revisa el identificador y la nota. La nota admite hasta 1000 caracteres." });
  }

  try {
    const { rows } = await pool.query(
      "UPDATE inferencias SET execution_note = $1 WHERE id = $2 AND usuario_id = $3 RETURNING execution_note",
      [note || null, id, req.user.sub]
    );
    if (!rows.length) return res.status(404).json({ msg: "No se encontró una inferencia propia con ese identificador." });
    res.json(rows[0]);
  } catch (error) {
    console.error("Error al guardar la nota de inferencia:", error.message);
    res.status(500).json({ msg: "No se pudo guardar la nota. Intenta de nuevo." });
  }
});

// Comparación independiente de los filtros y la paginación del historial.
router.get("/training-runs/:run_id/versions", requireAuth, requireRole(1, 2), async (req, res) => {
  const { run_id } = req.params;
  if (!/^[1-9]\d{0,18}$/.test(run_id) || BigInt(run_id) > 9223372036854775807n) {
    return res.status(400).json({ msg: "Identificador de entrenamiento inválido." });
  }

  const sql = `
    SELECT tr.run_id, vm.id AS version_id, vm.version, tr.started_at,
           tr.algoritmo, tr.dataset_name, tr.dataset_path, tr.n_rows, tr.n_features,
           tr.target_column, tr.duration_sec, tr.hyperparams,
           tr.metrics - 'confusion_matrix' - 'scatter_data' - 'feature_importance' - 'errors' - 'group_sizes' AS metrics
    FROM training_runs base
    JOIN versiones_modelos original ON original.id = base.version_id
    JOIN versiones_modelos vm ON vm.modelo_id = original.modelo_id
    JOIN training_runs tr ON tr.version_id = vm.id
    WHERE base.run_id = $1 AND base.status = 'SUCCESS'
      AND tr.status = 'SUCCESS' AND tr.algoritmo = base.algoritmo
    ORDER BY vm.version_number DESC NULLS LAST, tr.started_at DESC NULLS LAST, tr.run_id DESC`;
  try {
    const { rows } = await pool.query(sql, [run_id]);
    if (!rows.length) return res.status(404).json({ msg: "No se encontró la versión guardada." });
    res.json(rows);
  } catch (error) {
    console.error("Error al consultar versiones", error);
    res.status(500).json({ msg: "No se pudieron cargar las versiones." });
  }
});

router.get("/training-runs/:run_id", requireAuth, requireRole(1, 2), async (req, res) => {
  const { run_id } = req.params;

  const sql = `
    SELECT
      tr.*,
      u.nombre AS creador_nombre,
      u.email AS creador_email,
      vm.version,
      m.nombre AS nombre_modelo
    FROM training_runs tr
    LEFT JOIN versiones_modelos vm ON vm.id = tr.version_id
    LEFT JOIN modelos m ON m.id = vm.modelo_id
    LEFT JOIN usuario u ON u.id::TEXT = tr.created_by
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


router.post("/clustering", requireAuth, requireRole(1, 2), async (req, res) => {
    await proxyStreamingRequest(req, res, "clustering", "/api/cluster-stream", "clustering");
});

router.post("/classification", requireAuth, requireRole(1, 2), async (req, res) => {
    await proxyStreamingRequest(req, res, "classification", "/api/classify-stream", "classification");
});

router.post("/prediction", requireAuth, requireRole(1, 2), async (req, res) => {
    await proxyStreamingRequest(req, res, "prediction", "/api/train-stream", "prediction");
});

export default router;