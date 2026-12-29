-- ============================================
--    Estructura base del proyecto DScience
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
--  Tabla: Rol
-- ============================================
CREATE TABLE rol (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

-- ============================================
-- Tabla: Usuario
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
-- Tabla: Documentos
-- ============================================
CREATE TABLE documentos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255),
    owner_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    mongo_ref VARCHAR(255),  
    size BIGINT,          
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ============================================
--  Tabla: Datasets Procesados 
-- ============================================
CREATE TABLE datasets_procesados (
    id SERIAL PRIMARY KEY,
    documento_original_id INTEGER REFERENCES documentos(id) ON DELETE CASCADE,
    nombre_configuracion VARCHAR(150), 
    target_column VARCHAR(100),        
    mongo_ref VARCHAR(255),           
    task_type VARCHAR(255),
    size BIGINT,                              
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
--  Tabla: Modelos
-- ============================================
CREATE TABLE modelos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255),
    descripcion TEXT,
    tipo_problema VARCHAR(50),  
    owner_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    version_counter INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
--  Tabla: VersionesModelos
-- ============================================
CREATE TABLE versiones_modelos (
    id SERIAL PRIMARY KEY,
    modelo_id INTEGER REFERENCES modelos(id) ON DELETE CASCADE,
    version VARCHAR(50),
    version_number INTEGER,
    legacy_version VARCHAR(50),
    modelo_uri TEXT,        
    mongo_ref VARCHAR(255), 
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX versiones_modelos_model_number ON versiones_modelos (modelo_id, version_number);

-- ============================================
--  Tabla: Entrenamientos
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
--  Tabla: Inferencias
-- ============================================
CREATE TABLE inferencias (
    id SERIAL PRIMARY KEY,
    version_modelo_id INTEGER REFERENCES versiones_modelos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    mongo_detail_ref VARCHAR(255),
    execution_note VARCHAR(1000),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Relaciones adicionales
-- ============================================

CREATE TABLE usuario_modelo (
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    modelo_id INTEGER REFERENCES modelos(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, modelo_id)
);

CREATE TABLE training_runs (
  run_id         BIGSERIAL PRIMARY KEY,
  version_id     BIGINT NULL,
  algoritmo      TEXT NOT NULL,
  status         TEXT NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  started_at     TIMESTAMPTZ,
  ended_at       TIMESTAMPTZ,
  duration_sec   NUMERIC,       
  dataset_name   TEXT,
  dataset_path   TEXT,
  n_rows         INTEGER,
  n_features     INTEGER,
  target_column  TEXT,
  hyperparams    JSONB,
  metrics        JSONB,
  request_payload JSONB,
  error_message  TEXT,
  created_by     TEXT,
  version_changes VARCHAR(1000),
  version_reason VARCHAR(1000)
);

-- ============================================
--  Datos iniciales 
-- ============================================
INSERT INTO rol (nombre) VALUES ('Admin'), ('Investigador'), ('Usuario');
