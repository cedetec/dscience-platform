# Evaluación ampliada de D-Science RAG

Evaluación local con 48 preguntas distintas, 40 con respuesta en el manual y 8 fuera de alcance. Cada uno de los tres modelos recibió el mismo conjunto en una ronda. Las 144 consultas terminaron sin errores HTTP o de generación. El corpus, la configuración de generación y la revisión del índice se mantuvieron fijos. P06 valida el flujo de ayuda sobre columnas incompatibles y se distingue de la generación libre.

## Modelos de respuesta

| Modelo | Preguntas con cita esperada | Respuestas redactadas | Extractos | Respuesta guiada | Abstenciones con respuesta en el manual | Mediana con generación y sin primera consulta |
|---|---:|---:|---:|---:|---:|---:|
| Gemma 4 E2B | 36/40 | 38 | 0 | 1 | 1 | 0,81 s |
| Llama 3.2 1B | 17/40 | 7 | 13 | 1 | 19 | 0,60 s |
| Qwen 2.5 0.5B | 32/40 | 11 | 27 | 1 | 1 | 0,56 s |

Los tres se abstuvieron en las 8 preguntas fuera de alcance. La recuperación del RAG de producción encontró una referencia esperada entre las cuatro primeras fuentes en 36 de las 40 preguntas con respuesta. Una cita esperada significa que al menos un identificador coincide con la referencia. No implica que cada afirmación de la respuesta esté respaldada. La evaluación ampliada no usa un juez de fidelidad ni replica literalmente las métricas de la tesis. Los datos crudos permiten revisar afirmaciones y citas caso por caso.

La primera consulta de cada bloque tardó 2,79 s con Gemma, 2,58 s con Llama y 7,59 s con Qwen. Son tiempos del entorno local con su estado de residencia previo, sin descarga forzada de modelos. Las medianas de la tabla excluyen la primera pregunta, las abstenciones resueltas por recuperación y la respuesta guiada sin generación.

La respuesta de Gemma a la pregunta sobre comparar versiones pasó de 112 palabras en la primera prueba del piloto a 36 en esta ejecución. La mediana de sus 48 salidas fue de 25 palabras. El RAG pide un máximo de tres pasos y unas 60 palabras. La fuente ampliable conserva el detalle. El caso de columnas incompatibles prioriza U22.12 y usa una guía de esa fuente, sin depender de que un modelo escoja entre un artículo sobre inferencia y otro sobre la vista previa durante la carga.

## SQLite frente a Chroma

Se copiaron los 209 vectores de documentos de 768 dimensiones del índice activo. Cada vector de consulta se generó una sola vez con EmbeddingGemma y se pasó a ambos motores. Se ejecutaron cinco rondas de las 48 consultas, 240 búsquedas por motor, con alternancia del orden de ejecución. Se comparó el **tramo denso aislado** en el mismo equipo. Los tiempos excluyen el cálculo del embedding, FTS5, el umbral de abstención, las reglas del RAG y la generación.

| Motor | Método | Hit@4 en preguntas con respuesta | Mediana | P95 | Tamaño en disco |
|---|---|---:|---:|---:|---:|
| SQLite + Python | Coseno exacto | 39/40 | 3,54 ms | 4,03 ms | 1,07 MiB |
| Chroma 1.5.9 | Coseno HNSW | 39/40 | 0,43 ms | 0,62 ms | 1,33 MiB |

Los cuatro resultados coincidieron en orden en las 48 consultas. El ensayo aislado y el RAG tienen distintos resultados de recuperación porque el segundo incorpora un umbral, coincidencias léxicas y reglas de consulta. Los aproximadamente 3 ms ahorrados en la búsqueda densa justifican considerar Chroma si crecen el volumen, la concurrencia o las necesidades de filtrado. Se conserva SQLite para el corpus actual. Este ensayo no midió contención, corpus grandes ni latencia de un servidor Chroma remoto.

## Memoria e historial

- Ollama mantiene el generador y el modelo de embeddings hasta 15 minutos tras el último uso si hay memoria. El tiempo se cambia con `RAG_KEEP_ALIVE` en Compose o el entorno. Cambiar de modelo o agotar recursos puede provocar expulsión y una próxima carga. Las imágenes de Docker no necesitan cambiar para modificar esa duración.
- Los embeddings del manual se guardan en SQLite y se recalculan si cambia el corpus o el modelo de embeddings. El servicio calcula el vector de cada consulta nueva y mantiene hasta 256 vectores recientes en una caché en memoria para consultas de texto idéntico. La caché no guarda respuestas, no persiste tras reiniciar y no hace equivalencias semánticas entre preguntas.
- Con sesión se conservan preguntas, respuestas, modelo y fuentes en MongoDB. En invitados, las conversaciones se mantienen en la interfaz durante la sesión del navegador. El asistente usa la pregunta previa en seguimientos breves según una regla y vuelve a buscar evidencia. No reutiliza automáticamente una respuesta antigua ni decide semánticamente si bastan fuentes recuperadas en otro turno.

## Archivos y reproducción

- [Preguntas y referencias](preguntas-48.json)
- [Respuestas, fuentes y duraciones por consulta](resultados-48.jsonl)
- [Comparación de índices por caso](resultados-indices.json)
- [Script de comparación de índices](comparar_indices.py)
- [Exportación de vectores de consulta](exportar_vectores_consulta.py)

Para repetir la prueba de LLM, sigue las instrucciones de la [evaluación inicial](README.md) usando `preguntas-48.json`. Para repetir la comparación densa, exporta los vectores de consulta en el contenedor de RAG con `python /app/exportar_vectores_consulta.py /app/preguntas-48.json`. Copia una instantánea de `/data/index.sqlite3` y ejecuta localmente `python comparar_indices.py index.sqlite3 consultas.json` con Chroma 1.5.9.
