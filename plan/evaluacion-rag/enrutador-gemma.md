# Enrutamiento por contexto con Gemma

Se comparó el enrutador final de Gemma 4 E2B con la regla anterior. Se usaron los mismos seis casos de seguimiento y cambio de tema, tres rondas, el mismo índice Chroma y el mismo generador. Cada par recibió la misma pregunta anterior y los mismos identificadores de fuente. Se alternó el orden de los brazos, se limpió la caché de vectores de consulta y se midió el tiempo dentro del microservicio. También se ejecutaron diez turnos independientes de cortesía, uso de D-Science y temas externos.

| Métrica | Regla anterior | Gemma con verificación de evidencia |
|---|---:|---:|
| Decisiones de reutilización o búsqueda esperadas | 18/18 | 18/18 |
| Respuestas que conservaron el conjunto de citas esperado | 18/18 | 18/18 |
| Latencia mediana por turno | 0,614 s | 1,239 s |

La diferencia mediana emparejada fue de **+0,625 s** con Gemma. El modelo hace una llamada corta para decidir antes de generar. En este conjunto obtuvo la misma cobertura de citas que la regla. La ventaja evaluada consiste en usar el texto del contexto y añadir cortesía y control de dominio mediante una política de conversación. La clasificación por contexto no aceleró estos casos.

| Caso | Ruta final | Fuente | Regla | Gemma |
|---|---|---|---:|---:|
| S01. Resumir comparación | Reutilizar | U13.10 | 0,722 s | 1,368 s |
| S02. Simplificar descarga | Reutilizar | U18.09 | 0,626 s | 1,325 s |
| S03. Qué revisar primero en las columnas | Reutilizar | U22.12 | <1 ms | 0,622 s |
| S04. Cambiar a formato CSV | Buscar | U05.02 | 0,601 s | 1,172 s |
| S05. Cambiar al cierre de sesión sin anunciarlo | Buscar | U02.07 | 0,706 s | 1,411 s |
| S06. Preguntar por PDF tras comparar | Buscar | U13.10 y U18.03 | 0,077 s | 0,646 s |

## Cortesía y límites

Los tres turnos de cortesía recibieron una respuesta breve sin consultar el manual. Los tres turnos de uso de D-Science buscaron y citaron fuentes previstas. En los cuatro turnos externos no se ofreció ayuda externa. Tres fueron redirigidos inmediatamente y el cuarto pasó por recuperación, que se abstuvo por falta de evidencia. Por eso se distingue el resultado observado al usuario de la exactitud de la clasificación.

Gemma elige una de cinco rutas: bienvenida, agradecimiento, fuera de dominio, reutilizar o buscar. Para cortesía y redirección el servidor devuelve un texto institucional breve. Para reutilizar, Gemma debe proponer un pasaje literal de las fuentes previas. El servicio verifica el pasaje y la revisión de las fuentes, y vuelve a buscar si no puede sostener la respuesta con citas válidas. Ante un fallo del enrutador, usa la búsqueda documental como respaldo.

La primera versión obtuvo 15/18 con citas esperadas, al reutilizar la fuente de Excel para una pregunta sobre cerrar sesión. Exigir el pasaje corrigió ese caso. Una variante posterior que añadía una etiqueta separada de dominio al mismo prompt contextual rechazó seguimientos válidos y fue descartada. La variante final aplica un prompt contextual cuando hay fuentes disponibles y uno corto cuando no las hay. El conjunto sirvió para ajustar el sistema y no sustituye una evaluación ciega sobre conversaciones inéditas.

## Archivos

- [Casos de seguimiento](seguimientos.json)
- [Casos de dominio](dominio.json)
- [Resultados finales](resultados-enrutador-final.jsonl)
- [Resultados iniciales](resultados-enrutador-inicial.jsonl)
- [Variante descartada con etiqueta adicional de dominio](resultados-enrutador-dominio.jsonl)
- [Script de comparación](probar_enrutador.py)
