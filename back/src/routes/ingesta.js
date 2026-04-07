import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import pool from "../db/postgres.js";
import { MongoClient, ObjectId } from "mongodb"; 
import { Parser } from "json2csv";
import http from "http";

const router = express.Router();

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: Infinity } 
});

const INGESTION_SERVICE_URL = "http://ingestion_service:8000";
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";
const DB_NAME = "dscience_db"; 

const keepAliveAgent = new http.Agent({ 
    keepAlive: true, 
    timeout: 1800000 
});

const downloadDataset = async (req, res) => {
    const { id } = req.params;
    const { format } = req.query;
    let client;

    try {
        const pgRes = await pool.query(
            "SELECT mongo_ref, nombre_configuracion FROM datasets_procesados WHERE id = $1", 
            [id]
        );

        if (pgRes.rows.length === 0) {
            return res.status(404).json({ message: 'Dataset no encontrado en SQL' });
        }

        const { mongo_ref, nombre_configuracion } = pgRes.rows[0];
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(DB_NAME);
        const collection = db.collection('documentos_procesados'); 
        const doc = await collection.findOne({ _id: new ObjectId(mongo_ref) });

        if (!doc) {
            return res.status(404).json({ message: 'Datos no encontrados en Mongo' });
        }
        if (format === 'csv') {
            const dataToConvert = doc.data || doc.filas || doc.results || [doc]; 

            const json2csvParser = new Parser();
            const csv = json2csvParser.parse(dataToConvert);

            const fileName = (nombre_configuracion || 'dataset').replace(/ /g, "_");
            res.header('Content-Type', 'text/csv');
            res.header('Content-Disposition', `attachment; filename="${fileName}.csv"`);
            
            return res.send(csv);
        }
        return res.json(doc);

    } catch (error) {
        res.status(500).send("Error interno del servidor");
    } finally {
        if (client) await client.close();
    }
};

// ==========================================
// Subir archivo al microservicio de ingesta
// ==========================================
router.post("/upload", upload.single("file"), async (req, res) => {
  req.setTimeout(1800000); 

  if (!req.file) {
    return res.status(400).json({ ok: false, msg: "No se envió ningún archivo" });
  }
  const { usuario_id } = req.body; 
  
  if (!usuario_id) {
     return res.status(400).json({ ok: false, msg: "Falta el ID del usuario (owner_id)" });
  }

  try {
    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    // 2. IMPORTANTE: Agregamos el agente HTTP y los timeouts a Axios
    const response = await axios.post(`${INGESTION_SERVICE_URL}/ingest`, formData, {
      headers: { ...formData.getHeaders() },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 1800000,           
      httpAgent: keepAliveAgent,  
    });

    if (!response.data.ok) {
      throw new Error(response.data.error || "Error en microservicio de ingesta");
    }

    const { mongo_id, rows } = response.data;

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
      console.error("Error en la subida a Python:", error.message);
      res.status(500).json({ ok: false, error: error.message });
  }
});

// ==========================================
// Listar documentos disponibles en Postgres
// ==========================================
router.get("/documentos", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, titulo, size, creado_en FROM documentos ORDER BY creado_en DESC"
    );
    res.json(result.rows);
  } catch (error) {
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
    res.status(500).json({ ok: false, error: "Error de servidor" });
  }
});

// ==========================================
// Obtener columnas detectadas 
// ==========================================
router.get("/documentos/:id/columnas", async (req, res) => {
  const { id } = req.params;
  let client;
  
  try {
    const pgRes = await pool.query("SELECT mongo_ref FROM documentos WHERE id = $1", [id]);
    if (pgRes.rows.length === 0) return res.status(404).json({ error: "Documento no encontrado en SQL" });
    
    const mongoId = pgRes.rows[0].mongo_ref;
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
    res.status(500).json({ error: error.message });
  } finally {
    if (client) await client.close();
  }
});


// ==========================================
// Obtener datos desde Mongo (Sin Límite)
// ==========================================
router.get("/documentos/:id/preview", async (req, res) => {
  const { id } = req.params;
  let client;

  try {
    const pgRes = await pool.query("SELECT mongo_ref FROM documentos WHERE id = $1", [id]);
    
    let mongoId;
    if (pgRes.rows.length > 0) {
      mongoId = pgRes.rows[0].mongo_ref;
    } else {
      const pgProcRes = await pool.query("SELECT mongo_ref FROM datasets_procesados WHERE id = $1", [id]);
      if (pgProcRes.rows.length === 0) return res.status(404).json({ error: "Documento no encontrado" });
      mongoId = pgProcRes.rows[0].mongo_ref;
    }

    client = new MongoClient(MONGO_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    
    const rawData = await db.collection("raw_data")
      .find({ dataset_id: new ObjectId(mongoId) })
      .project({ _id: 0, dataset_id: 0 }) 
      .toArray();

    res.json(rawData);

  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    if (client) await client.close();
  }
});

// ==========================================
// 1. DESCARGAR DATASET PROCESADO 
// ==========================================
router.get('/documentosprocesados/:id/download', async (req, res) => {
    const { id } = req.params;
    const { format } = req.query;
    let client;

    try {
        const pgRes = await pool.query(
            "SELECT mongo_ref, nombre_configuracion FROM datasets_procesados WHERE id = $1", 
            [id]
        );

        if (pgRes.rows.length === 0) return res.status(404).json({ message: 'Dataset procesado no encontrado en SQL' });

        const { mongo_ref, nombre_configuracion } = pgRes.rows[0];
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(DB_NAME);
        
        let doc = await db.collection('processed_data').findOne({ _id: new ObjectId(mongo_ref) });

        if (!doc) {
            doc = await db.collection('documentos_procesados').findOne({ _id: new ObjectId(mongo_ref) });
        }

        if (!doc) return res.status(404).json({ message: 'Datos no encontrados en Mongo' });
        
        if (format === 'csv') {
            let dataToConvert = [];

            if (doc.features_data && doc.feature_names) {
                dataToConvert = doc.features_data.map((row, index) => {
                    let obj = {};
                    doc.feature_names.forEach((name, i) => {
                        obj[name] = row[i];
                    });
                    if (doc.target_data && doc.target_data[index] !== undefined) {
                        const targetColName = doc.target_name || doc.target_column || 'Target';
                        obj[targetColName] = doc.target_data[index];
                    }
                    return obj;
                });
            } else {
                dataToConvert = doc.data || doc.filas || doc.results || [doc]; 
            }

            const json2csvParser = new Parser();
            const csv = json2csvParser.parse(dataToConvert);
            const fileName = (nombre_configuracion || 'dataset_procesado').replace(/ /g, "_");
            
            res.header('Content-Type', 'text/csv');
            res.header('Content-Disposition', `attachment; filename="${fileName}.csv"`);
            return res.send(csv);
        }
        
        return res.json(doc);
    } catch (error) {
        console.error(error);
        res.status(500).send("Error interno del servidor");
    } finally {
        if (client) await client.close();
    }
});

// ==========================================
// 2. DESCARGAR DOCUMENTO CRUDO 
// ==========================================
router.get('/documentos/:id/download', async (req, res) => {
    const { id } = req.params;
    let client;

    try {
        const pgRes = await pool.query(
            "SELECT mongo_ref, titulo FROM documentos WHERE id = $1", 
            [id]
        );

        if (pgRes.rows.length === 0) return res.status(404).json({ message: 'Documento raw no encontrado en SQL' });

        const { mongo_ref, titulo } = pgRes.rows[0];
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(DB_NAME);

        const rawData = await db.collection("raw_data")
            .find({ dataset_id: new ObjectId(mongo_ref) })
            .project({ _id: 0, dataset_id: 0 }) 
            .toArray();

        if (!rawData || rawData.length === 0) return res.status(404).json({ message: 'Datos no encontrados en Mongo' });

        const json2csvParser = new Parser();
        const csv = json2csvParser.parse(rawData);

        let baseName = titulo ? titulo.replace('.csv', '') : 'raw_dataset';
        const fileName = baseName.replace(/ /g, "_");

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', `attachment; filename="${fileName}.csv"`);
        return res.send(csv);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error interno del servidor");
    } finally {
        if (client) await client.close();
    }
});

// ==========================================
//Eliminar Documento Crudo (Raw Data)
// Borra de Postgres y sus documentos en Mongo
// ==========================================
router.delete("/documentos/:id", async (req, res) => {
    const { id } = req.params;
    let client;

    try {
        // 1. Obtener la referencia de Mongo antes de borrar en SQL
        const pgRes = await pool.query("SELECT mongo_ref FROM documentos WHERE id = $1", [id]);
        
        if (pgRes.rows.length === 0) {
            return res.status(404).json({ ok: false, msg: "Documento no encontrado" });
        }
        
        const mongoId = pgRes.rows[0].mongo_ref;

        // 2. Borrar de PostgreSQL (Las llaves foráneas en cascada deberían encargarse del resto si tienes)
        await pool.query("DELETE FROM documentos WHERE id = $1", [id]);

        // 3. Borrar de MongoDB (Limpiar la basura)
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(DB_NAME);
        
        // Borrar metadata padre
        await db.collection("datasets").deleteOne({ _id: new ObjectId(mongoId) });
        
        // Borrar filas hijas asociadas
        await db.collection("raw_data").deleteMany({ dataset_id: new ObjectId(mongoId) });

        res.json({ ok: true, msg: "Documento original eliminado correctamente de SQL y Mongo" });

    } catch (error) {
        console.error("Error al eliminar documento crudo:", error);
        res.status(500).json({ ok: false, msg: "Error al eliminar el documento" });
    } finally {
        if (client) await client.close();
    }
});

// ==========================================
// Eliminar Dataset Procesado
// ==========================================
router.delete("/documentosprocesados/:id", async (req, res) => {
    const { id } = req.params;
    let client;

    try {
        // 1. Obtener la referencia de Mongo
        const pgRes = await pool.query("SELECT mongo_ref FROM datasets_procesados WHERE id = $1", [id]);
        
        if (pgRes.rows.length === 0) {
            return res.status(404).json({ ok: false, msg: "Dataset procesado no encontrado" });
        }
        
        const mongoId = pgRes.rows[0].mongo_ref;

        // 2. Borrar de PostgreSQL
        await pool.query("DELETE FROM datasets_procesados WHERE id = $1", [id]);

        // 3. Borrar de MongoDB
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(DB_NAME);
        
        await db.collection("documentos_procesados").deleteOne({ _id: new ObjectId(mongoId) });

        res.json({ ok: true, msg: "Dataset procesado eliminado correctamente de SQL y Mongo" });

    } catch (error) {
        console.error("Error al eliminar dataset procesado:", error);
        res.status(500).json({ ok: false, msg: "Error al eliminar el dataset procesado" });
    } finally {
        if (client) await client.close();
    }
});

export default router;