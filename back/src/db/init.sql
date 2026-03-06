-- ============================================
-- 🚀 Estructura base del proyecto DScience
-- PostgreSQL + referencias a MongoDB
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 🧩 Tabla: Rol
-- ============================================
CREATE TABLE rol (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

-- ============================================
-- 👤 Tabla: Usuario
-- ============================================
CREATE TABLE usuario (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    password VARCHAR(100) NOT NULL,
    rol_id INTEGER REFERENCES rol(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 📄 Tabla: Documentos
-- ============================================
CREATE TABLE documentos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255),
    owner_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    mongo_ref VARCHAR(255),  -- referencia al _id de Mongo
    size BIGINT,          -- tamaño en bytes
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🧪 Tabla: Datasets Procesados (Vectores)
-- ============================================
CREATE TABLE datasets_procesados (
    id SERIAL PRIMARY KEY,
    documento_original_id INTEGER REFERENCES documentos(id) ON DELETE CASCADE,
    nombre_configuracion VARCHAR(150), -- Ej: "Normalizado sin columna ID"
    target_column VARCHAR(100),        -- Ej: "Test Results" (NULL para clustering)
    mongo_ref VARCHAR(255),            -- referencia al _id de Mongo (Colección: processed_data)
    task_type VARCHAR(255),
    size BIGINT,                      -- tamaño en bytes        
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🤖 Tabla: Modelos
-- ============================================
CREATE TABLE modelos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255),
    descripcion TEXT,
    tipo_problema VARCHAR(50),  
    owner_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🧱 Tabla: VersionesModelos
-- ============================================
CREATE TABLE versiones_modelos (
    id SERIAL PRIMARY KEY,
    modelo_id INTEGER REFERENCES modelos(id) ON DELETE CASCADE,
    version VARCHAR(50),
    modelo_uri TEXT,        -- ruta del modelo (archivo, endpoint, etc.)
    mongo_ref VARCHAR(255), -- referencia al documento en Mongo
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🧮 Tabla: Entrenamientos
-- ============================================
CREATE TABLE entrenamientos (
    id SERIAL PRIMARY KEY,
    modelo_id INTEGER REFERENCES modelos(id) ON DELETE CASCADE,
    version VARCHAR(50),
    documento_id INTEGER REFERENCES documentos(id) ON DELETE CASCADE,
    estado VARCHAR(50),
    mongo_id VARCHAR(255),
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🔍 Tabla: Inferencias
-- ============================================
CREATE TABLE inferencias (
    id SERIAL PRIMARY KEY,
    version_modelo_id INTEGER REFERENCES versiones_modelos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    mongo_detail_ref VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 🔗 Relaciones adicionales (N:M)
-- ============================================

-- Usuario usa modelos (N:M)
CREATE TABLE usuario_modelo (
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    modelo_id INTEGER REFERENCES modelos(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, modelo_id)
);

CREATE TABLE IF NOT EXISTS training_runs (
  run_id         BIGSERIAL PRIMARY KEY,
  version_id     BIGINT NULL,
  algoritmo      TEXT NOT NULL,
  status         TEXT NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  started_at     TIMESTAMPTZ,
  ended_at       TIMESTAMPTZ,
  duration_sec   NUMERIC,       -- recomendable NUMERIC o DOUBLE PRECISION
  dataset_name   TEXT,
  dataset_path   TEXT,
  n_rows         INTEGER,
  n_features     INTEGER,
  target_column  TEXT,
  hyperparams    JSONB,
  metrics        JSONB,
  request_payload JSONB,
  error_message  TEXT,
  created_by     TEXT
);

-- ============================================
-- 🔹 Datos iniciales (Roles y Usuario demo)
-- ============================================
INSERT INTO rol (nombre) VALUES ('Admin'), ('Investigador'), ('Usuario');

INSERT INTO usuario (email, nombre, password, rol_id)
VALUES ('admin@dscience.cl', 'Admin DScience', '1234' , 1);

INSERT INTO usuario (email, nombre, password, rol_id)
VALUES ('user@dscience.cl', 'User DScience', '1234' , 3);
