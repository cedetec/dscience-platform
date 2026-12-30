# Pruebas de versiones y resultados de D-Science

Ejecuta desde la raíz del repositorio con Bash, OpenSSL, Docker Compose v2, Node 22.12 o posterior, Git con el historial de la rama principal y Chrome. El frontend necesita las dependencias del archivo de bloqueo. Usa rutas temporales nuevas para cada ejecución.

```bash
set -e
QA_DIR=$(mktemp -d)
(cd front && CI=true npm test -- --watch=false --runInBand)
(cd front && CI=true BUILD_PATH="$QA_DIR/build" GENERATE_SOURCEMAP=false npm run build)
docker compose config -q
docker compose -f docker-compose.dev.yml config -q
bash qa/run.sh > "$QA_DIR/results.json"
QA_PICS="$QA_DIR" node qa/browser.mjs "$QA_DIR/build" "$QA_DIR/results.json"
docker exec -i dscience-rag python - < microservices/rag/test_app.py
```

## Aislamiento y dependencias

El script de integración obtiene las etiquetas de imágenes de los contenedores locales de D-Science. Puedes sustituirlas por imágenes disponibles localmente mediante QA_BACK, QA_PREDICTION, QA_CLUSTERING, QA_CLASSIFICATION, QA_POSTGRES y QA_MONGO. La imagen del backend debe incluir Jest y Supertest. El script monta las rutas y los servicios Python del directorio actual en modo de solo lectura. Cada ejecución crea una red interna, dos bases temporales y una clave de prueba. Al salir elimina el proyecto temporal con sus volúmenes. No publica puertos.

La prueba del asistente usa el contenedor local actualizado. Sustituye las llamadas al modelo y al índice por respuestas controladas. Para el navegador, CHROME permite especificar otro ejecutable de Chromium. El servidor de prueba escucha solo en la dirección local. El navegador usa una sesión de prueba y reproduce las respuestas guardadas por la prueba de integración.

## Criterios de aceptación

- Entrenar y recargar los diez algoritmos. Comprobar el ajuste del escalador, las predicciones o grupos y el rechazo de parámetros, usuarios y evaluaciones vencidas.
- Crear un administrador inicial y validar permisos. Verificar que los perfiles sin privilegios no puedan modificar cuentas ni consultar entrenamientos restringidos.
- Ejecutar dos versiones por tarea por la ruta Express real, los servicios Python, MongoDB y PostgreSQL. Exigir igualdad de métricas, duración, parámetros y notas. Rechazar métricas enviadas por el cliente como fuente de resultados.
- Verificar que las consultas de comparación solo incluyan versiones del modelo seleccionado y que las listas omitan los puntos. Aplicar las dos migraciones sobre el esquema actualizado.
- Abrir el historial y la comparación en Chrome a 1560 y 390 px. Verificar las tarjetas y gráficos, alternar vistas, intercambiar versiones, cerrar con Escape y detectar desbordamiento horizontal.
- Verificar datos históricos parciales, ceros, R² negativo y cambios en puntos porcentuales. Comprobar que un fallo del detalle no mezcle versiones y que un fallo del servicio de usuarios no muestre cuentas ficticias.

## Alcance de la última ejecución local

Pasaron 19 pruebas de React, 31 del backend y 16 del asistente, además de la prueba parametrizada de diez algoritmos, las seis versiones de integración y los seis escenarios en Chrome. La compilación con CI y la validación de ambos archivos Compose terminaron correctamente.

Estas comprobaciones no certifican la capacidad con tráfico real, la restauración de respaldos, el despliegue desde imágenes nuevas, la configuración TLS ni la calidad de las respuestas del modelo en GPU. Antes del despliegue verifica esos puntos en el entorno de destino. El servicio de entrenamiento conserva el estado temporal por una hora en el contenedor. Si se usan varias réplicas, se requiere afinidad de sesión o almacenamiento compartido para recuperar la ejecución.

## Compatibilidad con la instalación original

El script crea una segunda base de QA con el esquema de `7bd9c5f`, sin importar cuentas iniciales. Inserta una cuenta de prueba con contraseña protegida con bcrypt, dos versiones antiguas en orden inverso, una ejecución con métricas y una inferencia con detalle en MongoDB. Ejecuta ambas migraciones dos veces. Comprueba el inicio de sesión, los identificadores, las versiones originales en `legacy_version`, la numeración por fecha y la lectura del detalle desde el servicio de inferencia. Requiere el objeto Git original en el clon de pruebas.

La prueba verifica las rutas almacenadas, sin cargar modelos históricos de producción. Conserva los volúmenes originales de PostgreSQL, MongoDB y modelos. Antes de actualizar, respalda los tres y comprueba las migraciones y la carga de un modelo real en una copia aislada. No reinicialices la base existente. Para reconstruir gráficos hacen falta los valores de la evaluación original. Las métricas agregadas por sí solas no contienen los puntos, intervalos ni importancias.

## Inventario de dependencias

[Comparación de las 238 alertas](dependabot-238.csv) entre los archivos de bloqueo de `06dfd09` y `6b302a0`. Para cada manifiesto se contrastaron todas las versiones instaladas del paquete con el rango publicado en la alerta de Dependabot. Las 5 críticas, 117 altas, 100 medias y 16 bajas coincidían en la primera revisión. Ninguna coincide en la segunda. El estado de las alertas en la rama predeterminada se administra por separado.

Para comprobar el estado actual, ejecuta desde la raíz con acceso al registro npm.

```bash
for dir in front back; do
  (cd "$dir" && npm audit --package-lock-only --audit-level=high && npm audit --package-lock-only --omit=dev)
done
```

El inventario cubre los dos archivos de bloqueo npm. No equivale a una auditoría de imágenes Docker, de dependencias Python ni de la configuración del entorno.
