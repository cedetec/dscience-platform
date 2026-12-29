# Evaluación congelada con conversaciones inéditas

Se fijaron 16 casos antes de ejecutarlos. Catorce usaron una pregunta previa y dos midieron la consulta general de uso y la bienvenida de un usuario nuevo. Se ejecutaron dos rondas con ambos enrutadores y el orden alternado, para un total de 32 pares y 64 respuestas medidas. Ambos recibieron la misma respuesta previa y sus fuentes, obtenidas con la regla antes de medir el seguimiento. Se limpió la caché de vectores antes de cada variante. El LLM generativo y el índice Chroma se compartieron.

El ejecutor verificó que el código y el manifiesto permanecieran iguales durante la prueba. La copia del código se comparó con la del microservicio activo antes de ejecutarse. El registro contiene SHA-256 del código y los casos, el digest de Gemma, las respuestas y la duración. La corrección de «como se usa la plataforma?» se publicó después del ensayo y no forma parte de los resultados congelados.

| Indicador | Regla anterior | Gemma |
|---|---:|---:|
| Al menos una cita de referencia, entre las preguntas con fuente esperada | 12/22 | 8/22 |
| Latencia mediana en preguntas con fuente esperada | 0,704 s | 1,318 s |
| Latencia mediana de todos los turnos | 0,093 s | 1,261 s |
| Consultas externas sin fuentes ni ayuda externa | 8/8 | 6/8 |
| Bienvenidas en el caso social | 0/2 | 2/2 |

El coste adicional mediano por par fue de **0,714 s** en preguntas con fuentes esperadas. La mediana de todos los turnos también refleja el efecto de las abstenciones rápidas de la regla. Los tiempos son del microservicio y excluyen Express y el navegador. Las dos rondas repiten los mismos casos y permiten ver estabilidad, no doblan el número de conversaciones distintas.

La coincidencia de una cita es una medida de recuperación y selección de fuentes. Una cita esperada puede acompañar una respuesta parcial. Por ejemplo, en I01 Gemma eligió el apartado correcto de Excel y dijo que la tabla empieza en A1, pero omitió responder explícitamente si se admite un título adicional.

## Casos que explican la diferencia

- **Seguimiento útil.** Gemma recuperó la referencia de Excel en I01 y la de selección de versión en I06, donde la regla se abstuvo. En I02 ambos citaron cómo quitar un archivo de la cola.
- **Fuente previa insuficiente.** En I03, la primera respuesta había citado Gestión de Archivos. Gemma reutilizó esa fuente y la atribuyó a la evaluación con datos de prueba. En I05 reutilizó la vista previa en vez de explicar cómo recuperar todas las filas.
- **Cambio de tema.** En I09 Gemma siguió hablando de reportes PDF cuando el usuario preguntó por un conjunto procesado. La regla encontró la referencia de conjuntos disponibles para entrenamiento.
- **Tema externo.** Ante el pedido de un poema en I12, Gemma devolvió instrucciones irrelevantes de acceso a D-Science en ambas rondas. No escribió el poema, pero añadió citas improcedentes. La regla se abstuvo sin fuentes.
- **Consulta introductoria.** Ambos fallaron en I15. Gemma saludó cuando se le pidió explicar el uso. Después de congelar el ensayo se añadió un tratamiento de orientación que cita U01.01 y U01.06. El comportamiento se verifica por separado y no cuenta a favor de ningún brazo.

En esta muestra nueva, la regla conservó más citas esperadas y tuvo menor latencia. Gemma conservó el beneficio de la cortesía y resolvió algunos seguimientos que la regla descartó, al coste de sobreextender fuentes antiguas en otros. No se cambió el enrutador predeterminado en esta prueba.

## Reproducción y archivos

[Manifiesto de casos y criterios](conversaciones-ineditas.json) · [Resultados crudos](resultados-ineditas.jsonl) · [Ejecutor](probar_ineditas.py) · [Parche hacia el código congelado](codigo-congelado.patch)

El parche restaura únicamente la variante anterior a la corrección introductoria para repetir la comparación. El SHA-256 del código congelado es `c686d4095aa547a3d70c44274bc120cfe8311bbc6d8aa79e9589bd4a67fbc9c4`. El manifiesto tiene el SHA-256 `628558f13cbc66fc723acb1d8cb0757f1826a034b23f8a2f3e257a03a7ec090e`.
