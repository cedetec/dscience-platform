# Plan de integración RAG en D-Science

## Alcance

El asistente responderá preguntas de uso con fragmentos de los manuales y citará los apartados consultados. Ollama seguirá generando las respuestas. La aplicación añadirá la búsqueda de contenido antes de invocar el modelo y conservará el historial actual en MongoDB. El primer alcance es la documentación de D-Science. Las consultas sobre registros, archivos cargados o estado de la infraestructura en tiempo real quedan fuera de esta integración.

## Corpus y permisos

El [manual de usuario](../docs/D-Science-RAG.md) incluye los 23 capítulos de la edición de diciembre de 2026. La [referencia técnica histórica](../docs/D-Science-Referencia-Tecnica.md) queda fuera del índice. Cada identificador de cita U es estable aunque cambie el número impreso de la sección.

| Contenido | Acceso propuesto |
|---|---|
| Apartados U y R aprobados | Invitados y cuentas autenticadas, según el público asignado |
| Apartados T aprobados | Personal de soporte técnico con permiso explícito |
| Credenciales, direcciones privadas y ejemplos con datos sensibles | Excluir del índice |

Revisar cada apartado R porque combina los dos manuales. Los manuales son la fuente editorial y el Markdown unificado es el insumo de indexación. Generar dos colecciones lógicas a partir de una clasificación explícita. No conceder acceso técnico en función de la pregunta, el historial ni un rol enviado por el navegador. Resolver el permiso en el servidor antes de buscar. Si falta el permiso técnico, la consulta se limita al corpus de uso autorizado.

## Etapas

1. **Preparar el corpus de usuario.** Validar IDs únicos, referencias y público. Dividir por encabezado de nivel 3, conservando el título y los pasos completos de cada procedimiento. Dividir los apartados largos por bloques coherentes. Guardar ID, título, fuente, público y revisión del documento con cada fragmento. Crear un conjunto de preguntas en español con sus apartados esperados.
2. **Construir la indexación.** Implementar un comando que lea el Markdown, detecte cambios por hash y genere embeddings con un modelo multilingüe dedicado en Ollama. Medir calidad y latencia en CPU antes de fijar el modelo. Usar un índice vectorial persistente con búsqueda léxica y actualizarlo de forma atómica. El piloto usa SQLite. PostgreSQL con pgvector queda como alternativa si aumenta el corpus. Reindexar cuando cambien el modelo de embeddings o las reglas de segmentación.
3. **Integrar recuperación y generación.** Mantener el contrato de `POST /api/assistant/chat` y añadir un campo opcional `sources`. La ruta verifica los permisos, recupera fragmentos autorizados con búsqueda híbrida y envía la pregunta y las fuentes a Ollama. La consulta de recuperación usa la pregunta actual y el contexto conversacional autorizado cuando sirve para interpretar referencias. El servidor controla las instrucciones del sistema y verifica que los IDs citados pertenezcan a lo recuperado. Ante evidencia insuficiente, el asistente pide el contexto que falta o indica el límite de la documentación disponible. Si el índice falla, informa de la indisponibilidad de la búsqueda documental.
4. **Mostrar fuentes y validar el piloto.** Mostrar título, ID y apartado en el chat y conservar las referencias con el mensaje para que sigan disponibles al reabrirlo. Probar en español consultas de permisos, archivos CSV, exportación, historial, comparación de versiones y preguntas fuera de alcance. Medir recuperación de la fuente esperada entre los cinco primeros resultados, fidelidad de las citas, respuestas sin respaldo y latencia en CPU.
5. **Habilitar soporte técnico.** Revisar la vigencia y sensibilidad de los apartados T. Activar su recuperación para el perfil autorizado una vez validados los controles de acceso, incluidas consultas de invitados, cambios de permisos y solicitudes que intenten recuperar contenido técnico a través del historial.

## Criterios de aceptación del piloto

- El asistente recupera y cita el procedimiento de comparación de versiones desde el apartado U13.10.
- Las preguntas sobre exportación distinguen las filas de la vista previa de las filas disponibles en el historial.
- Las citas se pueden abrir y se conservan en conversaciones guardadas.
- Una cuenta sin acceso técnico obtiene cero fragmentos de la colección técnica.
- Un apartado modificado o eliminado se refleja al reindexar y el índice anterior sigue disponible si la actualización falla.
- El modelo de embeddings se configura por separado y queda fuera del selector de modelos de chat.

## Puntos de integración existentes

- `back/src/routes/assistant.js` recibe la pregunta y gestiona las conversaciones.
- `back/src/services/ollama.service.js` llama a Ollama para chat y lista modelos.
- `front/src/services/assistantChatService.js` consume el endpoint del asistente.
- PostgreSQL puede alojar el índice tras validar pgvector. MongoDB conserva el historial.

## Microservicio y selector de modelos

Mantener Express como API pública del asistente y punto de verificación de la sesión, permisos y propiedad de conversaciones. Añadir `rag_service` a Compose como un servicio interno sin puerto publicado. El microservicio recibe la consulta, el historial permitido, los ámbitos documentales autorizados por Express y el identificador del modelo generativo. Recupera fragmentos del índice, llama a Ollama y entrega la respuesta con fuentes, modelo efectivo y revisión del índice. Los documentos, el historial y la respuesta se tratan como datos.

| Contrato propuesto | Comportamiento |
|---|---|
| `POST /internal/answer` | Busca en los ámbitos permitidos, genera la respuesta y devuelve `reply`, `sources`, `model` e `index_revision`. |
| `GET /internal/models` | Expone únicamente modelos generativos aprobados cuya etiqueta está disponible en el runtime. Incluye identificador estable, nombre visible y modelo predeterminado. |
| `GET /health` y `GET /ready` | El primero indica que el proceso vive. El segundo comprueba que estén disponibles el índice y sus dependencias. |

El frontend conserva el selector y el contrato público de chat. Alimentar el selector con el catálogo aprobado, que puede incluir variantes base y LoRA publicadas con etiquetas distintas. Validar el identificador en el backend antes de llamar al servicio. Retirar los alias engañosos del código actual, como `GPT-4o` que se resuelve a Llama, y mostrar el nombre real. Seleccionar otro generador reutiliza el mismo índice. Cambiar el modelo de embeddings requiere reconstruir el índice con el nuevo espacio vectorial.

Usar un trabajo de indexación independiente del servidor de consultas. Alimentarlo inicialmente con `docs/D-Science-RAG.md`; conservar los ID de los apartados en las citas. Mantener los archivos de entrada de usuario fuera del corpus de documentación. Adaptar el modelo de mensajes de MongoDB para conservar fuentes y modelo efectivo sin impedir la lectura de mensajes antiguos.

## Decisión sobre LoRA

Conservar los adaptadores y sus artefactos. Lanzar el piloto con un modelo base como referencia y evaluar un LoRA compatible sobre las mismas preguntas, fragmentos, instrucciones y límites. Comparar fidelidad a la documentación, precisión de citas, calidad en español, latencia y comportamiento cuando falta evidencia. Si el adaptador inventa más respuestas o degrada las citas, dejarlo fuera del catálogo del asistente de soporte. Registrar por adaptador su modelo base exacto, versión y formato. Las versiones de modelos tabulares de D-Science tienen su propio ciclo de vida.

Documentación de referencia de Ollama sobre [embeddings](https://docs.ollama.com/api/embed), [catálogo de modelos](https://docs.ollama.com/api/tags) y [adaptadores en Modelfile](https://docs.ollama.com/modelfile).

## Primera implementación para el manual de usuario

La tesis final de Rojas, secciones 3.2.3.2 y 4.2.2.2, separa indexador, recuperación y generación. En su tabla 5.7, EmbeddingGemma obtuvo recall de 0,99 en las pruebas locales, frente a 0,97 con Nomic. La tabla 5.9 identifica a Gemma 4 E2B como la alternativa de menor latencia en los equipos del estudio. Esos resultados corresponden al corpus y al hardware evaluados en la tesis. Sirven para elegir candidatos y diseñar una evaluación local con preguntas sobre D-Science.

| Componente | Implementación |
|---|---|
| Corpus | Apartados `Uxx.xx` del Manual de Usuario en `docs/D-Science-RAG.md`. |
| Embeddings | `embeddinggemma` en Ollama. Modelo y contenido se incluyen en la revisión del índice. |
| Índice | Chroma persistente en el volumen `rag_index`, similitud del coseno y refuerzo léxico FTS5 en memoria. |
| Generación | Modelos instalados con capacidad de completar texto, filtrados por el catálogo opcional del despliegue. El predeterminado actual es `gemma4:e2b`. |
| Citas | El servicio entrega bloque, título y extracto del manual. Valida que los identificadores citados estén en el contexto recuperado. El chat conserva las fuentes y el modelo en MongoDB. |
| Operación | El microservicio se inicia en red interna y revisa el índice al arrancar. Los cambios del manual se incorporan reiniciando `rag`. |

La implementación adapta el enfoque de la tesis al Markdown semiestructurado. Usa unidades de procedimiento como fragmentos, prescinde de la extracción de PDF en ejecución y combina similitud semántica con términos exactos de la interfaz. Para una evaluación más completa, comparar EmbeddingGemma con Nomic usando las mismas preguntas, añadir un reranker solo si mejora la recuperación y medir Gemma 4 E2B y el Qwen disponible con la latencia de este equipo.

En D-Science no hay un entrenamiento LoRA integrado en el flujo anterior del asistente. Ese flujo enviaba el nombre de un modelo a Ollama y no leía datasets de preguntas y respuestas. Un adaptador podría estar empaquetado por fuera del repo, en una etiqueta publicada o en un modelo fusionado. Confirmarlo requiere revisar el Modelfile, el exportado original o el entrenamiento. Un archivo JSON o JSONL con pares de pregunta y respuesta puede alimentar el ajuste supervisado de LoRA en otro entorno. El artefacto resultante se publica para inferencia. El RAG usa el manual como evidencia consultable en cada pregunta y se actualiza al reindexar.


## Chroma y continuidad de conversación

El índice activo pasó a Chroma persistente en `/data/chroma`. Cuando coincide la revisión del corpus, el servicio importa los vectores del índice SQLite anterior y conserva ese archivo como respaldo. FTS5 en memoria mantiene la señal léxica. Chroma crea una colección por revisión y devuelve candidatos densos. Las citas usan los mismos identificadores del Manual de Usuario.

Por turno, Express entrega la pregunta anterior y solo los identificadores de fuente y revisión de la última respuesta. En una cuenta los obtiene del historial propio en MongoDB. En modo invitado, el navegador los conserva durante la conversación. El microservicio reconstruye los fragmentos desde su índice y descarta referencias desconocidas o de otra revisión. Solo reutiliza fuentes ante una referencia explícita o una solicitud de reformulación, y cuando los términos relevantes del seguimiento aparecen en las fuentes anteriores. Si aparecen temas nuevos, si falta evidencia o si el generador no cita correctamente, vuelve a buscar. Las respuestas que reutilizan fuentes muestran un indicador en el chat.

El prompt de sistema se define en `respond()` de `microservices/rag/app.py`. Pide español, instrucciones para principiantes, empezar por la acción, unas 60 palabras y hasta tres pasos. La salida estructurada limita los identificadores posibles a los documentos entregados. El código valida esa salida y puede mostrar un extracto breve con la fuente completa desplegable.

Ollama recibe `keep_alive: -1` como entero para la generación y los embeddings. El servicio precarga EmbeddingGemma y Gemma al iniciar. Se pueden comprobar residencia y ubicación con `ollama ps`. Cambiar a generadores adicionales o superar la VRAM disponible puede provocar una expulsión. Para volver a una duración acotada, ajustar `RAG_KEEP_ALIVE`.

## Enrutador conversacional Gemma

Gemma decide, a partir del turno y los fragmentos del manual disponibles, si conviene reutilizar fuentes, buscar, saludar, agradecer o redirigir una consulta externa. La reutilización exige una frase literal de las fuentes autorizadas de la revisión activa. La respuesta a una pregunta de uso sigue pasando por la validación de citas. Cortesía y redirección usan textos institucionales sin recuperación ni generación abierta.

`RAG_ROUTING=gemma` activa el enrutador. `RAG_ROUTING=rule` restaura la política anterior y `RAG_ROUTER_MODEL` permite fijar la etiqueta del clasificador por separado del selector de generación. La [evaluación comparada](evaluacion-rag/enrutador-gemma.md) recoge la cobertura de citas, el aumento de latencia y los casos de dominio.

`RAG_ROUTING=hybrid` activa la clasificación de ámbito con Gemma y deja la decisión de reutilizar fuentes o volver a buscar a la regla anterior. Si falla la clasificación, el microservicio aplica la regla documental. Gemma sigue siendo el predeterminado de Compose. La [evaluación de las tres variantes](evaluacion-rag/enrutador-hibrido.md) documenta sus resultados con el mismo conjunto de conversaciones.

### Guías y continuidad del manual de diciembre de 2026

Cada sección de nivel tres con identificador U contiene un procedimiento o concepto autocontenido. La línea **Fuente** referencia la sección impresa. **Consultas** reserva coincidencias exactas normalizadas para las tres guías de inicio. **Siguiente** enlaza una etapa con otra del manual sin exponer esa marca al usuario. Las consultas breves que solo piden avanzar usan ese enlace si las fuentes del último turno tienen una única continuación y corresponden a la revisión activa. La ruta se registra como `lookup`.

Sin fuentes previas elegibles, Gemma clasifica el ámbito y la búsqueda conserva la pregunta original. Con evidencia previa, el enrutador puede reutilizarla o reformular la búsqueda. El recuperador también admite candidatos entre los tres primeros de FTS5 con al menos dos términos de consulta en el título. Si la consulta tiene un solo término significativo y solo existe un resultado léxico, se admite si el título contiene ese término. Este refuerzo permite localizar títulos y nombres propios con baja similitud vectorial. Los permisos se comprueban en la API independientemente del chat.
