# D-Science: Plataforma de Ciencia de Datos para Investigación Colaborativa

**D-Science** es una plataforma experimental diseñada para estandarizar y facilitar el ciclo de vida de la ciencia de datos en entornos de investigación. El sistema permite la ingesta, preprocesamiento, entrenamiento y despliegue de modelos de Machine Learning a través de una interfaz intuitiva, eliminando las barreras técnicas de infraestructura para los investigadores.

Desarrollada como proyecto de título para la carrera de **Analista en Computación Científica** en la **Universidad de Santiago de Chile (USACH)**.

## 🚀 Características Principales

* **Gestión de Datos:** Ingesta de archivos (CSV/Excel) con almacenamiento estructurado en bases de datos NoSQL.
* **Preprocesamiento Modular:** Herramientas para limpieza de datos, normalización y transformación de variables.
* **Entrenamiento de Modelos:** Soporte para algoritmos de clasificación, regresión y clustering (Scikit-Learn).
* **Inferencia en Tiempo Real:** Módulo dedicado para cargar modelos entrenados y realizar predicciones sobre nuevos datos.
* **Arquitectura Modular:** Basada en microservicios para separar la lógica de negocio, el procesamiento analítico y la interfaz de usuario.
* **Principios FAIR:** Enfocada en la trazabilidad y reproducibilidad de los experimentos científicos.

## 🛠️ Stack Tecnológico

La plataforma utiliza una arquitectura de microservicios contenida en un entorno controlado:

* **Frontend:** React (SPA) con Bootstrap para una interfaz responsiva.
* **Backend (Orquestador):** Node.js operando como API Gateway y gestor de lógica de negocio.
* **Servicios Analíticos:** Python (FastAPI) para el procesamiento de datos y ejecución de modelos de ML.
* **Bases de Datos:** * **PostgreSQL:** Gestión de usuarios, metadatos y persistencia relacional.
    * **MongoDB:** Almacenamiento de datasets y resultados de inferencia.
* **Infraestructura:** Docker y Docker Compose para la orquestación de contenedores.

## 🏗️ Arquitectura de Despliegue

A diferencia de los sistemas distribuidos tradicionales, este proyecto implementa una **arquitectura de microservicios en un nodo único (VPS)**. Esto permite:
1.  **Aislamiento de procesos:** Cada módulo (ML, API, DB) corre de forma independiente.
2.  **Eficiencia de recursos:** Optimizado para despliegues en servidores de capacidad moderada sin la complejidad de un clúster.
3.  **Mantenimiento simplificado:** Actualización selectiva de servicios mediante Docker sin afectar la disponibilidad total del sistema.

## 💻 Instalación y Uso

### Requisitos previos
* Docker 
* Docker Compose

### Despliegue rápido
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/cedetec/dscience-platform.git
   cd dscience-platform
   ```
2. Configurar variables de entorno: Crear archivos .env según las especificaciones del proyecto.
3. Levantar la infraestructura completa
   ```bash
   docker compose up -d --build
   ```

En instalaciones nuevas, configura `JWT_ACCESS_SECRET` con un valor privado y aleatorio en el entorno del backend. Crea la primera cuenta desde Bash cuando PostgreSQL esté listo. El comando solo funciona con la tabla de usuarios vacía. Usa de 12 caracteres a 72 bytes para la contraseña inicial.

```bash
read -rs -p 'Contraseña inicial ' ADMIN_PASSWORD
printf '%s' "$ADMIN_PASSWORD" | docker compose exec -T back node src/db/first-admin.js admin@example.org "Administrador"
unset ADMIN_PASSWORD
```

Sustituye el correo del ejemplo por el del administrador real. Para desarrollo, usa `docker compose -f docker-compose.dev.yml` y el nombre del servicio de backend correspondiente. Las instalaciones existentes conservan sus cuentas. Revisa y cambia las contraseñas de demostración antes de exponer el servicio.

Consulta la [guía de pruebas automatizadas](qa/README.md) antes de desplegar.

Si actualizas una instalación con un volumen PostgreSQL existente, ejecuta las migraciones en orden antes de actualizar el backend. Una instalación nueva crea las columnas e índices desde `init.sql`.

```bash
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < back/src/db/migrations/001_execution_notes.sql
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < back/src/db/migrations/002_model_version_numbers.sql
```

La plataforma está disponible en dscience.cedetec.cl

## 📄 Autores

* **Vicente Santos Varas**
* **Cristobal Gallardo Cubillos**
* **Profesor Guía:** Oscar Rojas Díaz

### Asistente documental

El asistente usa el microservicio interno `rag`. Antes de indexar en una instalación nueva, instala el modelo de embeddings en Ollama y conserva al menos un modelo generativo.

```bash
docker compose up -d ollama
docker compose exec ollama ollama pull embeddinggemma
docker compose exec ollama ollama pull gemma4:e2b
docker compose up -d --build rag back front
docker compose logs rag
```

Cada cambio en los apartados de usuario se incorpora al reiniciar `rag`. El servicio conserva el índice vectorial de Chroma en la carpeta `chroma` del volumen `rag_index` y lo reconstruye si cambian los fragmentos o el modelo de embeddings. Configura `RAG_CHAT_MODELS` como lista de etiquetas separadas por comas si quieres limitar el selector. Consulta el [plan de integración](plan/RAG-D-Science.md).

`RAG_KEEP_ALIVE=-1` solicita a Ollama conservar los modelos cargados sin temporizador. El microservicio precarga el modelo de embeddings y el generador predeterminado al iniciar. La ubicación en GPU depende de que los modelos quepan en la VRAM. Consulta la [evaluación ampliada](plan/evaluacion-rag/evaluacion-48.md) y el [ensayo de seguimientos](plan/evaluacion-rag/seguimientos.md).

### Monitor local de infraestructura

Con Docker y Node.js en el anfitrión, ejecuta desde la raíz del proyecto el siguiente comando para actualizar el resumen de Administración cada diez segundos durante la sesión de usuario.

```bash
systemd-run --user --unit=dscience-stats --on-active=1s --on-unit-active=10s --timer-property=AccuracySec=1s "$(command -v node)" "$PWD/back/monitor.mjs"
```

Para desarrollo añade `dscience-back-dev` al final. El monitor lee los servicios de D-Science y entrega al backend un JSON de estado, CPU y RAM. La API requiere perfil de administrador o investigador y descarta muestras de más de 45 segundos. Al reiniciar el equipo hay que iniciar el temporizador de nuevo. Para detenerlo usa `systemctl --user stop dscience-stats.timer`.

### Fuentes del asistente en el chat

El frontend muestra las citas y los extractos del manual en desarrollo y los oculta en producción. Para cambiarlo, define `REACT_APP_SHOW_RAG_SOURCES=true` o `false` antes de compilar el frontend. Con Docker Compose, reconstruye el servicio `front`. El ajuste controla la presentación de mensajes nuevos e históricos. La API sigue entregando las fuentes y el historial conserva las referencias para los seguimientos.
