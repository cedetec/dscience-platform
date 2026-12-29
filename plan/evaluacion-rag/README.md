# Evaluación local del asistente RAG

El objetivo fue comparar los tres modelos de chat con la misma evidencia del Manual de Usuario de D-Science. Se ejecutaron 10 preguntas por modelo en tres rondas, con orden rotado por ronda. Ocho preguntas tienen respuesta en el manual y dos se diseñaron para comprobar la abstención. Se usó el microservicio en ejecución, Ollama 0.30.10, una RTX 4060 Ti de 8 GiB y el mismo índice de 209 fragmentos con EmbeddingGemma. El presupuesto de generación fue de 260 tokens, con un contexto configurado de 4096 y temperatura 0,1.

## Resultados

| Modelo | Síntesis completas | Respuestas completas, incluidos extractos | Contiene cita esperada | Extractos de respaldo | Mediana con modelo cargado |
|---|---:|---:|---:|---:|---:|
| Gemma 4 E2B | 18/24 | 18/24 | 21/24 | 0 | 0,71 s |
| Llama 3.2 1B | 0/24 | 17/24 | 17/24 | 17 | 0,40 s |
| Qwen 2.5 0.5B | 0/24 | 19/24 | 24/24 | 20 | 0,61 s |

La evidencia esperada apareció entre los cuatro fragmentos recuperados en los 8 casos con respuesta, en las tres rondas y con los tres modelos. Los tres se abstuvieron en las 6 consultas fuera del manual que recibió cada uno. Las abstenciones fuera del manual no llegaron a invocar un generador. La mediana excluye la primera pregunta de cada bloque y las abstenciones sin generación. Incluye la consulta de embeddings, la recuperación y la generación desde el microservicio. Excluye la red del navegador. No se forzó la expulsión de modelos entre bloques, por lo que una primera consulta puede encontrar el modelo aún cargado.

| Modelo | Primera consulta del bloque, por ronda | P95 de consultas con generación |
|---|---|---:|
| Gemma 4 E2B | 26,90 s · 17,77 s · 4,02 s | 17,77 s |
| Llama 3.2 1B | 2,30 s · 0,47 s · 7,38 s | 7,38 s |
| Qwen 2.5 0.5B | 2,40 s · 0,77 s · 2,47 s | 2,47 s |

En la primera consulta de Gemma, Ollama atribuyó 18,95 s a la carga del modelo. Con 24 consultas con generación por modelo, el P95 es sensible a esos primeros accesos.

- **Gemma** produjo las mejores síntesis. Falló las tres veces en P06 al citar un apartado cercano sobre previsualizar un CSV en Ingresar Docs, aunque el fragmento correcto sobre cabeceras estaba recuperado. En P07 aclaró que el selector es independiente de Inferencia, pero omitió cómo usarlo.
- **Qwen** mostró una fuente esperada en todas las preguntas contestables. Sus 19 respuestas completas fueron extractos del manual. En la segunda ronda de P04 citó el apartado correcto, pero indicó punto y coma en lugar de coma y omitió UTF-8.
- **Llama** devolvió 17 extractos completos y se abstuvo indebidamente en siete consultas con evidencia recuperada.

La cita esperada mide si aparece al menos un ID de referencia. La columna de respuestas completas usa una revisión manual de la respuesta visible frente a los criterios de cada caso. Una síntesis debe cumplir los mismos criterios y provenir de texto redactado por el modelo. Un identificador válido por sí solo no acredita que el texto responda correctamente. La revisión se hizo con el modelo visible y es un piloto con 10 preguntas únicas. Repetirlas mide la estabilidad de la salida y no aumenta el número de casos únicos.

## Qué cambiaría para una evaluación comparable con la tesis

Ampliaría el conjunto a 48 preguntas inéditas, con etiquetas de fuente y respuesta de referencia revisadas por dos personas. Incluiría preguntas directas, paráfrasis, procedimientos que combinan secciones y preguntas sin respuesta. Mediría los componentes por separado.

1. **Recuperación.** Comparar EmbeddingGemma y Nomic con los mismos fragmentos y un índice independiente para cada modelo. Registrar Hit@4, orden de la primera fuente correcta, precisión y recall de contexto. El Hit@4 de este piloto comprueba que aparece al menos una fuente aceptada, y no equivale al Context Recall de la tesis.
2. **Generación.** Entregar exactamente las mismas fuentes a cada LLM. Evaluar fidelidad, relevancia, completitud y precisión de citas. Revisar las contradicciones mediante evaluación humana a ciegas y usar RAGAS como medida complementaria si se validan sus juicios en español.
3. **Operación.** Medir latencia de recuperación y generación, TTFT si se habilita transmisión, memoria, arranque en frío forzado y concurrencia. Repetir en el equipo local y en producción. Registrar versión, etiqueta, cuantización y configuración de cada modelo.

## SQLite frente a Chroma

El índice SQLite ocupa 1 122 304 bytes y contiene 209 vectores de 768 dimensiones. La mediana del tramo de recuperación completo fue de aproximadamente 0,09 s e incluye calcular el embedding. El microservicio calcula coseno exacto con esos vectores y añade una señal léxica de FTS5. Es un archivo persistente y funciona sin otro servicio de datos. El coste de la búsqueda exacta crece con la cantidad de vectores.

La tesis usa Chroma. Chroma aporta un índice vectorial especializado y filtros por metadatos para administrar colecciones más amplias. Para comparar motores, usar los mismos embeddings, fragmentos, métrica, filtros, número de candidatos y política léxica con el LLM fuera de la medición. Medir latencia p50/p95, memoria, tiempo de indexación y acuerdo de top-k frente al coseno exacto. Este piloto midió el índice SQLite y deja abierta la comparación directa con Chroma. [Documentación de recursos e indexación de Chroma](https://cookbook.chromadb.dev/core/resources/)

## Reproducción

Con los modelos disponibles en Ollama y el índice de usuario listo, copia `benchmark.py` y `preguntas.json` al directorio `/app` del microservicio `rag`. Ejecuta desde el repositorio.

```bash
docker compose exec -T rag python /app/benchmark.py /app/preguntas.json \
  gemma4:e2b llama3.2:1b qwen2.5:0.5b --rounds 3 > resultados.jsonl
python3 plan/evaluacion-rag/resumir.py resultados.jsonl
```

La ejecución publicada se conserva en [resultados-local.jsonl](resultados-local.jsonl), con la respuesta visible, las fuentes, la salida cruda de Ollama y los tiempos. [preguntas.json](preguntas.json) contiene las referencias y criterios. [revision.json](revision.json) contiene la calificación de esa ejecución concreta.
