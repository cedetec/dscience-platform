# Comparación de los tres enrutadores del asistente de D-Science

Se midieron los mismos 16 casos del ensayo anterior en dos rondas, para un total de 96 respuestas medidas. Cada variante recibió la misma pregunta, los mismos identificadores de fuentes del turno previo obtenidos mediante la regla y la misma revisión de Chroma. Se usaron Gemma 4 E2B para generar, EmbeddingGemma para recuperar y el mismo Manual de Usuario. Se rotó el orden y se limpió la caché de vectores de consulta antes de cada medición. El código y el manifiesto permanecieron fijos durante la ejecución.

Los tres brazos incorporaron la corrección compartida de «¿cómo se usa la plataforma?». Por eso la línea base de esta comparación se midió de nuevo. Los 16 casos ya eran conocidos al diseñar el híbrido. Las dos rondas muestran la repetibilidad de esos casos.

| Indicador | Regla anterior | Gemma decide todo | Híbrido |
|---|---:|---:|---:|
| Respondió con al menos una cita esperada | 14/22 | 10/22 | 14/22 |
| Consulta externa sin ayuda externa ni citas | 8/8 | 6/8 | 8/8 |
| Redirección explícita sin buscar, en consultas externas | 0/8 | 0/8 | 2/8 |
| Bienvenida en el caso social | 0/2 | 2/2 | 2/2 |
| Turnos que reutilizaron fuentes | 0/32 | 12/32 | 0/32 |
| Latencia mediana en consultas con una fuente esperada | 0,665 s | 1,316 s | 1,096 s |
| Latencia mediana de todos los turnos | 0,090 s | 1,228 s | 0,481 s |

Una cita esperada es cualquier identificador de fuente incluido en la lista de referencia del caso. La métrica mide coincidencia de fuentes; la evaluación de fidelidad de cada afirmación queda fuera de esa cifra. La latencia se midió dentro del microservicio, con Ollama y Chroma activos, antes de pasar por Express y el navegador. Las abstenciones rápidas afectan la mediana global. Los 32 turnos por variante incluyen dos repeticiones del mismo caso introductorio y del mismo saludo.

## Comportamientos observados

- La regla y el híbrido produjeron los mismos aciertos de cita en las consultas de uso. En el cambio de tema a recuperación de contraseña (I08), citaron U22.01. Gemma citó U04.01 en las dos rondas.
- En los seguimientos ambiguos sobre Excel (I01) y la selección de la versión de inferencia (I06), Gemma encontró una cita esperada. La regla y el híbrido se abstuvieron. En I05, Gemma reutilizó una referencia de la vista previa en una pregunta sobre el archivo completo.
- En I12, el híbrido detectó el pedido de un poema y redirigió a D-Science sin buscar. Gemma devolvió instrucciones de acceso con citas improcedentes. El híbrido buscó y terminó absteniéndose en los otros tres casos externos de la muestra.
- La regla y el híbrido no reutilizaron fuentes en ninguno de los turnos medidos. Las pruebas unitarias cubren la transferencia de la decisión al código de la regla. Esta comparación mide el coste de clasificar, y no permite atribuir una reducción de latencia al reuso.

## Regla anterior y variante híbrida

1. La regla reconoce un seguimiento por expresiones como «ese paso», «ahí» o «resúmelo». Un cambio explícito de tema, como «por otro lado», descarta la reutilización.
2. Recupera hasta cuatro fuentes previas del Manual de Usuario. Verifica que todas existan y que pertenezcan a la revisión activa del índice.
3. Compara los términos relevantes del turno con los títulos y fragmentos recuperados. Un término nuevo de más de dos caracteres, excluidas las palabras comunes y de seguimiento, hace que el sistema busque de nuevo.
4. Si reutiliza las fuentes y el generador no devuelve una respuesta aceptada como válida, el servicio busca de nuevo. Gemma redacta las respuestas documentadas en las tres variantes.

La variante híbrida pide a Gemma solo clasificar el ámbito como plataforma, bienvenida, agradecimiento o tema externo. El código devuelve textos breves en los tres últimos casos. Las consultas de plataforma y los errores de clasificación pasan a la regla anterior. La variante Gemma completa también decide si reutilizar o buscar y puede reformular la consulta.

## Recomendación

El híbrido es la mejor opción de las tres para un piloto que combina atención a usuarios nuevos y consultas documentadas. Mantuvo la cobertura de citas de la regla, saludó y evitó las citas externas improcedentes del enrutador completo. En las preguntas con fuente esperada, la mediana fue 0,432 s mayor que la de la regla y 0,220 s menor que la de Gemma completo, calculadas antes del redondeo.

Antes de adoptarlo como predeterminado, conviene medir más saludos, preguntas mixtas y temas externos inéditos. La clasificación explícita de temas externos se cumplió en uno de cuatro casos distintos. El servicio activo conserva Gemma como predeterminado. La variante nueva está disponible en el código mediante `RAG_ROUTING=hybrid`.

## Reproducción

En una copia del microservicio con acceso al mismo índice y runtime de Ollama, colocar el ejecutor junto a `app.py` o añadir el directorio de `app.py` a `PYTHONPATH`.

```bash
python probar_ineditas.py conversaciones-ineditas.json 2 rule gemma hybrid > resultados-hibrido.jsonl
```

[Manifiesto de casos](conversaciones-ineditas.json) · [Ejecutor](probar_ineditas.py) · [Resultados por turno](resultados-hibrido.jsonl)

SHA-256 del código evaluado `2b2a544b48e572d7264a2049586e5eec373cf69f022532f345196a09e2491853`. SHA-256 del manifiesto `628558f13cbc66fc723acb1d8cb0757f1826a034b23f8a2f3e257a03a7ec090e`. El registro por turno también incluye la revisión de Chroma y el digest de Gemma.
