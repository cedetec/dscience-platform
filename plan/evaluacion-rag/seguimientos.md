# Seguimientos y cambios de tema con Chroma

La prueba comparó el modo adaptativo con búsquedas nuevas en todos los turnos. Usó el mismo modelo Gemma 4 E2B, el mismo índice Chroma de 209 fragmentos y las mismas preguntas anteriores. Se alternó el orden de ejecución y se vació la caché de vectores de consulta antes de cada variante. Se hicieron tres rondas de seis casos, 18 pares. Los tiempos son del microservicio y no incluyen el navegador ni Express. Chroma conservó los 209 vectores de la base anterior con una diferencia máxima por componente de 1,49 × 10⁻⁸ tras la normalización de punto flotante.

| Caso | Decisión en modo adaptativo | Citas | Mediana adaptativa | Mediana con búsqueda nueva |
|---|---|---|---:|---:|
| Resumir la comparación en una frase | Reutilizar | U13.10 | 0,724 s | 0,814 s |
| Explicar más simple la descarga completa | Reutilizar | U18.09 | 0,646 s | 0,805 s |
| Qué revisar primero en columnas incompatibles | Reutilizar con respuesta guiada | U22.12 | <1 ms | 0,083 s |
| Cambiar a la preparación de CSV | Buscar | U05.02 | 0,716 s | 0,651 s |
| Cambiar al cierre de sesión | Buscar | U02.07 | 0,674 s | 0,672 s |
| Preguntar por PDF después de comparar versiones | Buscar | U13.10 y U18.03 | 0,084 s | 0,089 s |

Los 18 pares conservaron los mismos conjuntos de citas. En los 9 turnos que reutilizaron fuentes, el ahorro mediano calculado por pares fue de 0,150 s. En cambios de tema no se intentó ahorrar la búsqueda. En los dos casos generativos el trabajo de Ollama sigue siendo la mayor parte del tiempo. La muestra es pequeña y mide continuidad y presencia de citas, no califica fidelidad en todos los tipos de seguimiento.

## Regla de continuidad

Se reutilizan fragmentos cuando el seguimiento refiere a lo anterior o pide reformularlo, y sus términos relevantes están cubiertos por las fuentes previas. Los identificadores se resuelven contra la revisión activa de Chroma. Si el usuario cambia de tema, introduce términos nuevos, la revisión cambió o el modelo no consigue contestar con citas válidas después de reutilizarlas, se realiza una búsqueda nueva. El caso de PDF distingue el reporte de una inferencia de la pantalla de comparación de versiones.

En sesiones autenticadas, Express consulta la última pareja de pregunta y respuesta en MongoDB. En modo invitado, el cliente transmite los identificadores y la revisión de la respuesta anterior. El servicio toma el texto de las fuentes del índice. La interfaz indica cuándo se usaron fuentes del turno anterior.

## Repetición

Copia `probar_seguimientos.py` y `seguimientos.json` en `/app` del microservicio y ejecuta lo siguiente.

```bash
docker compose exec -T rag python /app/probar_seguimientos.py /app/seguimientos.json 3 \
  > resultados-seguimientos.jsonl
```

Los resultados de esta ejecución están en [resultados-seguimientos.jsonl](resultados-seguimientos.jsonl). La comparación de Chroma con SQLite que precedió a la migración está en la [evaluación de 48 preguntas](evaluacion-48.md).
