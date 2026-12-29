# D-Science | Referencia histórica de soporte y operación

Apartados R y T de la edición anterior, revisión técnica `7bd9c5f`. Las pantallas y los ejemplos técnicos pueden diferir de la versión actual. Para instrucciones vigentes consulta el [manual de usuario](D-Science-RAG.md).

## Respuestas rápidas para consultas que abarcan varias pantallas

### R01 · ¿Por dónde empiezo si solo quiero obtener resultados de un archivo?

**Público** Usuarios de D-Science  
**Fuente** Usuario 1, 9 y 14–17 · Técnico 14

Si ya existe un modelo adecuado, entra en **Inferencia → Todos los Modelos**. Para usar una versión guardada basta una cuenta de usuario.

1. Decide qué salida necesitas. **Predicción** estima una cantidad, **Clasificación** elige una categoría conocida y **Clustering** asigna un grupo.
2. Comprueba el nombre y la versión. Pulsa **Ejecutar inferencia** y selecciona un CSV separado por comas o un XLSX con las columnas de entrada del modelo.
3. Ejecuta la tarea y comprueba varias filas. Busca `Valor_Predicho` para cantidades, `Predicción` para clases o `ID_Grupo` junto al nombre del grupo para segmentación.

Si falta el modelo, pide a un investigador o administrador que prepare los datos, entrene y guarde una versión.

### R02 · ¿Por qué mi CSV se cargó bien pero ahora da valores extraños o iguales?

**Público** Usuarios de D-Science  
**Fuente** Usuario 5 y 22 · Técnico 8 y 14

**Ingesta** puede reconocer un CSV separado por punto y coma que **Inferencia** interpreta como una sola columna. Además, la inferencia puede completar entradas ausentes con ceros, ignorar columnas adicionales y convertir categorías desconocidas a cero. Obtener un resultado no garantiza que el archivo coincida con el modelo.

1. Confirma la versión y pide la lista de entradas usada al entrenarla.
2. Compara encabezados, espacios, unidades y categorías con los ejemplos originales. Excluye la columna que se intenta predecir.
3. Prueba unas filas conocidas en XLSX o CSV separado por comas. Verifica las columnas y las salidas antes de procesar el lote completo.

### R03 · Terminé de entrenar y no encuentro mi modelo en el catálogo. ¿Se perdió?

**Público** Usuarios de D-Science  
**Fuente** Usuario 13, 14 y 22 · Técnico 9 y 13

El monitor muestra el resultado del entrenamiento. Para reutilizarlo en **Inferencia** hace falta guardar una versión.

1. Si el monitor sigue abierto, revisa si ya guardaste el modelo antes de repetir la acción. Usa **Guardar Modelo** o **Guardar Config**, según la tarea.
2. En **Administración → Historial de modelos**, limpia los filtros y busca el nombre o el Run ID. `RUNNING` indica una operación pendiente, `FAILED` un fallo y `SUCCESS` un guardado correcto.
3. Si figura como `SUCCESS`, vuelve a **Inferencia → Todos los Modelos**, borra filtros y verifica la versión. Si sigue ausente, comunica al administrador el Run ID, nombre, versión y hora.

### R04 · Cargué 125 filas y solo descargué 100. ¿Cómo recupero el resto?

**Público** Usuarios de D-Science  
**Fuente** Usuario 18 y 22 · Técnico 14

La descarga inmediata de resultados usa una muestra de hasta 100 filas. Cambiar a PDF no amplía esa muestra.

1. En **Inferencia → Historial de uso**, busca el modelo y comprueba la fecha de ejecución.
2. Selecciona **Descargar Resultados** y elige Excel o CSV.
3. Cuenta las filas sin incluir la cabecera. Si se guardaron 125 registros, el detalle debe contener 125.

Si falta el detalle, conserva el archivo original e informa de la versión, la hora y el recuento. El registro del historial y el contenido descargable se almacenan por separado.

### R05 · ¿Dónde busco mi historial de modelos, resultados o mensajes?

**Público** Usuarios de D-Science  
**Fuente** Usuario 13, 18 y 19 · Técnico 13–15

- **Administración → Historial de modelos** reúne solicitudes de guardado. Busca por nombre o Run ID para comprobar estado, parámetros y métricas. Requiere permisos de investigador o administrador.
- **Inferencia → Historial de uso** reúne aplicaciones de modelos a archivos. El panel muestra hasta 50 ejecuciones recientes. El administrador puede consultar otras cuentas.
- **Asistente → Mis conversaciones** permite recuperar chats de la cuenta. Las consultas de invitado son temporales. Copia el texto que quieras conservar antes de recargar.

### R06 · ¿Qué datos debo enviar a soporte si D-Science falla?

**Público** Usuarios de D-Science  
**Fuente** Usuario 22 · Técnico 20

Indica la pantalla, la acción exacta, la fecha y hora, el texto del error y si otras pantallas funcionan. Para un archivo, añade formato, separador y número de filas. Para un modelo, añade tarea, nombre, versión y Run ID si está disponible. Para una descarga incompleta, distingue entre la vista previa y el historial.

Oculta correos, datos privados y credenciales en las capturas. Nunca envíes contraseñas ni tokens. Si se interrumpió un guardado o una inferencia, consulta el historial correspondiente antes de repetir la operación.

### R07 · ¿Por qué cambió el F1 después de guardar el clasificador?

**Público** Usuarios de D-Science  
**Fuente** Usuario 11 y 13 · Técnico 11.1–11.2

En **Clasificación**, el monitor da más peso a las clases con más ejemplos. Las métricas guardadas usan el promedio macro, que da el mismo peso a cada clase. El F1 puede cambiar incluso con las mismas predicciones.

Comprueba la versión y el conjunto de prueba en **Historial de modelos**. En la matriz de confusión, las filas representan clases reales y las columnas representan predicciones. Revisa los errores fuera de la diagonal, especialmente en las clases con pocos ejemplos.

### R08 · ¿Qué hago si el clasificador termina pero falla al guardar?

**Público** Usuarios de D-Science  
**Fuente** Usuario 11 y 22.10 · Técnico 11.1

1. Abre **Administración → Historial de modelos** y comprueba el estado y el mensaje del intento.
2. Si usaste KNN, compara los vecinos con los ejemplos destinados al entrenamiento.
3. Cuenta las filas por clase. Una clase con un único ejemplo o una prueba con menos filas que clases puede impedir el reparto estratificado. Reúne más ejemplos o ajusta el reparto según la causa.
4. Corrige la configuración, vuelve a entrenar y comprueba que el guardado termina en `SUCCESS`.

### R09 · ¿La curva del monitor representa cada iteración real del algoritmo?

**Público** Usuarios de D-Science  
**Fuente** Usuario 9–12 · Técnico 9.2

La curva muestra una animación de progreso. El modelo ya se ha ajustado cuando se generan los puntos. Predicción simula 20 pasos, Clasificación interpola cinco valores y Clustering distribuye su indicador en ocho pasos. Para comparar resultados, utiliza las métricas finales de la misma tarea con los mismos datos y condiciones de evaluación.

### R10 · ¿Por qué el asistente contesta pero mi conversación no queda guardada?

**Público** Usuarios de D-Science  
**Fuente** Usuario 2 y 19 · Técnico 5 y 15

El asistente admite consultas temporales de invitados. Si caduca la sesión, el chat puede seguir respondiendo sin asociar los mensajes a tu cuenta.

1. Copia el texto que quieras conservar antes de recargar.
2. Vuelve a iniciar sesión y comprueba el nombre de la cuenta.
3. Abre **Asistente → Mis conversaciones** y busca el chat por título. Si no aparece, inicia una conversación autenticada y vuelve a aportar el contexto necesario.

La duración predeterminada de la sesión es de ocho horas y la organización puede configurarla.

## T01 · Descripción general del sistema

### T01.01 · Propósito y alcance funcional

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 1.1 · Descripción general del sistema · `7bd9c5f`

D-Science permite preparar datos tabulares, entrenar modelos de aprendizaje automático y aplicar una versión guardada a nuevos registros. La plataforma distingue tres tareas según el resultado esperado. La predicción estima un valor numérico, la clasificación asigna una categoría y el agrupamiento (*clustering*) identifica grupos de registros con características similares.

El panel de Inferencia permite seleccionar modelos y recuperar resultados anteriores. El panel de Administración reúne la preparación de datos, el entrenamiento y la consulta de ejecuciones. La interfaz habilita este segundo panel para investigadores y administradores, y reserva la gestión de cuentas al administrador. El asistente conversacional admite consultas con y sin sesión iniciada.

### T01.02 · Componentes principales del sistema

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 1.2 · Descripción general del sistema · `7bd9c5f`

| **Componente** | **Responsabilidad** |
| --- | --- |
| Interfaz web | React ejecuta la aplicación en el navegador. Nginx entrega los archivos estáticos y reenvía las solicitudes de API en producción. |
| API de aplicación | Express gestiona sesiones, consulta los registros de negocio y coordina las solicitudes a los servicios internos. |
| Preparación de datos | Ingesta convierte los archivos en registros. Preprocesamiento selecciona variables, codifica categorías y prepara los datos para cada tarea. |
| Entrenamiento | Tres servicios independientes ejecutan predicción, clasificación y agrupamiento. Cada servicio calcula métricas y atiende solicitudes de guardado. |
| Inferencia | Un sexto servicio de Python carga el artefacto de la versión seleccionada y procesa los registros de entrada. |
| Asistente | Express obtiene de Ollama el catálogo de modelos de lenguaje y las respuestas. MongoDB conserva los chats de usuarios autenticados. |
| Persistencia | PostgreSQL relaciona usuarios, documentos, modelos y ejecuciones. MongoDB almacena registros y resultados. Un volumen compartido conserva los artefactos de aprendizaje automático. |

**Referencias del repositorio** `front/src/App.js`, `front/src/components/Admin-dashboard.jsx`, `back/server.js`, `back/src/routes/index.js` y `docker-compose.yml`.

### T01.03 · Arquitectura general de la plataforma

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 1.3 · Descripción general del sistema · `7bd9c5f`

Docker Compose define un despliegue en un solo host. En producción, el navegador solicita la aplicación a Nginx. Las solicitudes a `/api/` pasan al servidor Express por el puerto 3000. Express accede a los servicios internos mediante la red `dscience-net`. Compose también publica el puerto 3000 en el host.

**Ingesta y preparación.** El servicio de ingesta descarta filas completamente vacías, registra el conjunto en `datasets` e inserta los registros en `raw_data` en lotes de hasta 5 000 filas. La API vincula el documento en PostgreSQL con el identificador de MongoDB. Preprocesamiento escribe la transformación en `processed_data` y la API registra la configuración en `datasets_procesados`.

**Entrenamiento y guardado.** Express retransmite el progreso como un flujo de eventos HTTP (`text/event-stream`). La solicitud de guardado crea la entrada en `training_runs` y llama a `/save_model`. En predicción, el servicio vuelve a ajustar el estimador con el conjunto completo antes de serializarlo. Por tanto, finalizar el monitor de entrenamiento y registrar una versión son operaciones distintas.

**Inferencia.** La API consulta la versión en PostgreSQL y envía la ruta del artefacto al servicio de inferencia en la cabecera `x-model-path`. El servicio carga el archivo, alinea las columnas y guarda el detalle en `inference_results`. La fila de `inferencias` conserva la referencia documental para las consultas posteriores.

### T01.04 · Stack tecnológico y versiones de dependencias

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 1.4 · Descripción general del sistema · `7bd9c5f`

| **Capa** | **Tecnologías y versiones del repositorio** |
| --- | --- |
| Interfaz | React 19.1.1, React Router DOM 7.13.1, Bootstrap 5.3.8, Recharts 3.1.2, Papa Parse 5.5.3 y XLSX 0.18.5. |
| Servidor | Node.js 20 Alpine, Express 4.22.1, Axios 1.13.6, Multer 2.1.1, bcrypt 6.0.0, jsonwebtoken 9.0.3, pg 8.16.3 y Mongoose 8.19.3. |
| Servicios analíticos | Python 3.9 Slim, FastAPI, Gunicorn, Uvicorn, PyMongo, pandas, NumPy, scikit-learn y Joblib según el servicio. |
| Infraestructura | Docker Compose, Nginx 1.27 Alpine, PostgreSQL 16, MongoDB 7 y Ollama con acceso a GPU en producción. |

Las versiones de paquetes JavaScript proceden de los dos archivos `package-lock.json`. Las imágenes indican la versión de su etiqueta. Los archivos `requirements.txt` y la imagen de Ollama carecen de versiones fijadas. La versión instalada depende de la construcción o descarga de cada imagen.
**Referencias del repositorio** `back/src/routes/modelos.js`, `microservices/*/main.py`, archivos Dockerfile, `front/nginx.conf` y `docker-compose.yml`.

### T01.05 · Diagrama general de arquitectura

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 1.5 · Descripción general del sistema · `7bd9c5f`

La figura agrupa los seis servicios analíticos por responsabilidad. Las flechas indican qué componente inicia una solicitud o accede a un recurso. Las respuestas siguen la conexión de origen.
**Diagrama 01-arquitectura** · Componentes y dependencias principales en producción.
**Acceso a los datos.** Express consulta PostgreSQL y MongoDB. Los servicios analíticos acceden directamente a MongoDB. Los tres servicios de entrenamiento escriben artefactos en `models_storage` y el servicio de inferencia los lee. Express también tiene montado ese volumen.

**Recursos del host.** Para consultar el estado de los contenedores, el backend ejecuta `docker ps` y `docker stats` mediante el socket Docker del host. Ollama utiliza el volumen independiente `ollama_data` para conservar los modelos de lenguaje.
**Referencias del repositorio** `docker-compose.yml`, `front/nginx.conf`, `back/src/routes/infradockers.js` y `back/src/services/ollama.service.js`.

## T02 · Estructura del proyecto

### T02.01 · Organización del repositorio

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 2.1 · Estructura del proyecto · `7bd9c5f`

La raíz contiene dos aplicaciones Node.js y seis unidades Python con construcción independiente. Los manifiestos Compose enlazan directorios, nombres de servicio y volúmenes. El directorio de cada contexto determina qué archivos puede copiar su Dockerfile.

| **Ubicación** | **Contenido y punto de entrada** |
| --- | --- |
| `front/src/` | `index.js` monta React. `App.js` compone navegación, rutas y asistente. Las vistas se dividen entre `components/Sections-adm` y `components/Sections`. |
| `back/src/` | `back/server.js` inicia Express. `routes` contiene los controladores, `db` los clientes y el esquema, `models` los documentos de chat y `services` el cliente Ollama. |
| `microservices/` | `ingestion`, `preprocessing`, `prediction`, `clasificacion`, `clustering` e `inferencia` exponen `main:app`. Cada carpeta mantiene su Dockerfile y sus dependencias. |
| Raíz y recursos | `docker-compose.dev.yml` y `docker-compose.yml` definen los entornos. `postman/` contiene solicitudes. `Doxyfile` genera HTML dentro de `front/public/`. |

### T02.02 · Dependencias entre módulos

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 2.2 · Estructura del proyecto · `7bd9c5f`

**Diagrama 02-componentes** · Dependencias principales de la interfaz con la capa HTTP.

El panel administrativo comparte el cliente de modelos con Inferencia. Un cambio en la forma de una versión afecta tanto al selector de guardado como al catálogo. Los artefactos de cobertura y `microservices/main_skip.py` quedan fuera del arranque definido por Compose.

**Referencias del repositorio** `front/src/App.js`, `back/server.js` y contextos de construcción de ambos manifiestos.

## T03 · Arquitectura del frontend

### T03.01 · Inicialización y navegación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 3.1 · Arquitectura del frontend · `7bd9c5f`

React Router resuelve rutas de navegador. El servidor de producción devuelve `index.html` para las rutas sin archivo físico. Bootstrap aporta la distribución visual, Lucide los iconos y Recharts los gráficos. La barra de navegación y el asistente se montan fuera del selector de rutas.

| **Ruta** | **Vista y comportamiento** |
| --- | --- |
| `/` y `/login` | Portada e inicio de sesión. Un usuario reconocido puede volver directamente al panel de inferencia. |
| `/docs` | `Docs.jsx` incrusta `/doxygen-static/html/index.html` en un marco. |
| `/dashboard` | `Dashboard.jsx` cambia entre catálogo, filtros por tarea e historial. `MyModels` abre la vista de inferencia según el tipo de problema. |
| `/admin` | `Admin-dashboard.jsx` elige la sección mediante estado local. `lastSelectedMenu` conserva la última selección. El contexto de navegación permite destacar un archivo desde el historial. |
| `/unauthorized` y * | Se distinguen la denegación de acceso y la ausencia de una ruta. |

### T03.02 · Estado, sesión y llamadas HTTP

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 3.2 · Arquitectura del frontend · `7bd9c5f`

`Login.jsx` almacena `user` serializado y `token` en localStorage. Los dos protectores de rutas comprueban la presencia de `user`. La expiración se detecta al validar el token en el servidor. Cerrar sesión elimina las credenciales locales. Administración también borra la sección guardada.

`ingestaService.js` envía FormData. `preprocessingService.js` consulta originales y columnas. `datasetService.js` carga procesados. `ModelosService.js` combina JSON, formularios y lectura incremental. Las vistas gestionan selección, carga, error y resultado mediante estado de React.

### T03.03 · Presentación y exportación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 3.3 · Arquitectura del frontend · `7bd9c5f`

Las vistas de inferencia construyen tablas y descargas en el navegador. XLSX genera libros, el exportador CSV crea un archivo y el reporte PDF usa la ventana de impresión. Los datos disponibles dependen de la respuesta recibida. Para comprobar integridad, comparar las filas exportadas con `total_rows` y recuperar el detalle histórico cuando exceda la vista previa.

**Referencias del repositorio** `front/src/components/Sections/Inference/`, `front/src/services/` y `front/nginx.conf`.

## T04 · Arquitectura del backend

### T04.01 · Arranque y orden de resolución

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 4.1 · Arquitectura del backend · `7bd9c5f`

`server.js` crea Express, registra CORS y el lector JSON e inicia la conexión Mongoose. La escucha HTTP se abre en `PORT` o 3000 sin esperar a que terminen todas las comprobaciones de dependencias. La respuesta de salud acredita que el proceso atiende HTTP.

| **Orden** | **Operación** |
| --- | --- |
| 1. Salud | `GET` `/api/health` responde con el indicador `ok`. |
| 2. Modelos | El montaje directo de `/api/modelos` precede al enrutador general. Sus controladores atienden entrenamiento, guardado, consulta e inferencia. |
| 3. Rutas generales | `routes/index.js` monta autenticación y asistente. El asistente aplica su propia política por operación. |
| 4. Autenticación | `requireAuth` valida el token antes de usuarios, ingesta, infraestructura y preprocesamiento. |

### T04.02 · Clientes y transferencia de datos

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 4.2 · Arquitectura del backend · `7bd9c5f`

El pool de `pg` usa las variables POSTGRES. Las consultas simples se ejecutan en el pool. El guardado reserva un cliente para delimitar la transacción. Mongoose administra las conversaciones y el controlador de ingesta utiliza además MongoClient para leer directamente las colecciones analíticas.

Multer recibe `file` en memoria. El backend reconstruye el multipart con `form-data` y lo reenvía por Axios. En entrenamiento solicita `responseType` de tipo `stream` y conecta la respuesta al canal HTTP. La API evita materializar el historial de eventos completo, aunque sí mantiene archivos de carga completos en memoria.

### T04.03 · Errores y consulta de infraestructura

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 4.3 · Arquitectura del backend · `7bd9c5f`

Un error previo al envío de cabeceras puede comunicarse con un código HTTP. Una vez abierto el flujo, el cliente debe distinguir un evento de error de un cierre sin resultado final. Las rutas combinan `msg`, `error`, `detalle` y `detail` según el origen del fallo.

El controlador de infraestructura ejecuta Docker CLI mediante `child_process`, interpreta la salida JSON y combina inventario y estadísticas. Depende del montaje del socket y de los permisos del proceso.

**Referencias del repositorio** `back/src/db/`, `back/src/routes/index.js`, `modelos.js`, `ingesta.js` e `infradockers.js`.

## T05 · Autenticación, autorización y seguridad

### T05.01 · Autenticación con correo y contraseña, vigencia del JWT y cierre de sesión

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 5.1 · Autenticación, autorización y seguridad · `7bd9c5f`

El esquema inicial asigna 1 a Admin, 2 a Investigador y 3 a Usuario. El inicio de sesión busca el correo exacto. Si el valor almacenado empieza por `$2`, el controlador aplica bcrypt. Para registros heredados compara texto directamente. El alta y el cambio de clave usan bcrypt con coste 10. El script de migración usa coste 12 y omite claves con ese prefijo.

El JWT incluye `sub`, `email`, `nombre` y `rol_id`. `JWT_ACCESS_TTL` determina su duración, por defecto 8 horas. El middleware exige `Authorization:` `Bearer` seguido del token. No existe una ruta de renovación. El cierre de sesión local deja vigente un token ya emitido hasta que expire.

**Diagrama 05-sesion** · Inicio de sesión y validación de una ruta protegida.

### T05.02 · Controles efectivos y medidas antes de publicar

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 5.2 · Autenticación, autorización y seguridad · `7bd9c5f`

**Roles.** La interfaz restringe Usuarios al administrador y excluye al rol 3 de Administración. El servidor define `requireRole`, pero el montaje de usuarios exige solo autenticación. Aplicar la comprobación de rol en las operaciones administrativas y verificarla sobre las rutas reales.

**Propiedad.** Modelos se monta antes del control general. El historial usa campos de identidad declarados por el cliente. Proteger las rutas, derivar el identificador de `sub` y validar la propiedad de cada registro. Adaptar los clientes que hoy omiten Bearer.

**Configuración.** CORS permite localhost en 8081 y 3000 y el origen HTTPS configurado en el servidor. Revisar la lista al cambiar de dominio. Sustituir secretos distribuidos y claves iniciales, restringir acceso al socket y limitar la publicación de puertos.

**Referencias del repositorio** `back/src/routes/auth.js`, `middlewares/auth.js`, `users.js` y `back/src/scripts/hash_passwords.js`.

## T06 · Arquitectura de datos y persistencia

### T06.01 · Modelo relacional

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 6.1 · Arquitectura de datos y persistencia · `7bd9c5f`

PostgreSQL mantiene identificadores, relaciones de propiedad y referencias a contenido externo. Las flechas continuas van de la tabla referenciada a la dependiente. Una relación 1:N admite cero o más hijos. Las claves foráneas simples permiten nulos. La asociación discontinua representa un enlace lógico sin restricción SQL.

**Diagrama 06-relacional** · Relaciones declaradas en init.sql y enlace lógico de las ejecuciones.

### T06.02 · Integridad y ciclo de vida

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 6.2 · Arquitectura de datos y persistencia · `7bd9c5f`

Al eliminar un rol, `usuario.rol_id` queda nulo. Al eliminar una cuenta se conservan sus modelos con propietario nulo, pero se eliminan en cascada sus documentos, inferencias y asociaciones. La eliminación de un modelo propaga el borrado a sus versiones y desde ellas a sus inferencias.

`entrenamientos` y `usuario_modelo` forman parte del esquema. El historial que presenta la interfaz consulta `training_runs`. Sus campos `version_id`, `created_by` y `dataset_path` requieren comprobación independiente. Una fila puede existir aunque la versión asociada ya no esté disponible.

El anexo D enumera los atributos y restricciones del esquema. Antes de depurar registros, resolver las referencias lógicas y comprobar qué contenidos se conservan en MongoDB y en disco.

### T06.03 · Modelo documental y separación de bases

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 6.3 · Arquitectura de datos y persistencia · `7bd9c5f`

Los servicios Python y las rutas documentales seleccionan `dscience_db` explícitamente. Mongoose usa la base incluida en `MONGO_URI`, que en ambos entornos revisados es `dscience`. Una copia limitada a la base analítica deja fuera las conversaciones.

**Diagrama 06-documental** · Referencias desde documentos dependientes hacia su origen o conversación.

`raw_data` distribuye las filas en documentos individuales. `processed_data` materializa las matrices y sus diccionarios en un documento por configuración. `inference_results` reúne el detalle de cada archivo. El tamaño de estos documentos puede limitar una carga que sí superó la ingesta.

### T06.04 · Resolución de referencias entre almacenes

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 6.4 · Arquitectura de datos y persistencia · `7bd9c5f`

**Diagrama 06-enlaces** · Referencias desde SQL hacia documentos y archivos.

Para reconstruir una inferencia, localizar su versión por `version_modelo_id`, comprobar `modelo_uri` desde el contenedor de inferencia y resolver `mongo_detail_ref` como ObjectId. La ruta pertenece al espacio de archivos del contenedor. El nombre de archivo por sí solo no recupera las métricas ni los datos de entrada.

**Referencias del repositorio** `back/src/db/init.sql`, `back/src/models/` y `microservices/inferencia/main.py`.

## T07 · Microservicio de ingesta de datos

### T07.01 · Recepción y validación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 7.1 · Microservicio de ingesta de datos · `7bd9c5f`

El navegador admite selección múltiple y envía un archivo por solicitud. Express exige `file` y `usuario_id`. Express mantiene el archivo en memoria sin límite finito en Multer y configura 30 minutos de espera para la transferencia. La vista permite hasta 1 000 MB por archivo y también ofrece TXT, PDF e imágenes. El lector Python solo contempla extensiones minúsculas `.csv`, `.xls` y `.xlsx`. Para Excel se declara openpyxl, pero falta un lector explícito para el formato XLS antiguo. Preferir XLSX.

### T07.02 · Conversión y almacenamiento

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 7.2 · Microservicio de ingesta de datos · `7bd9c5f`

Pandas detecta el separador CSV con `sep=None` y el motor Python. En Excel lee la primera hoja por defecto. El proceso excluye filas enteramente vacías y crea los metadatos antes de insertar lotes de 5 000 filas. Cada fila incorpora `dataset_id`. El servicio lee el archivo completo y construye una lista de registros antes de dividirla.

**Diagrama 07-ingesta** · La API inserta documentos en PostgreSQL tras la respuesta de ingesta.

### T07.03 · Consulta, descarga y eliminación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 7.3 · Microservicio de ingesta de datos · `7bd9c5f`

La lista de columnas procede de `datasets.columns_detected`. La vista previa consulta `raw_data`, omite identificadores internos y materializa todos los registros. La descarga original reconstruye CSV, por lo que pierde formato, fórmulas y hojas adicionales del libro.

La eliminación del original borra primero en SQL y después elimina metadatos y filas en MongoDB. Un fallo entre escrituras puede dejar datos huérfanos. Para procesados, la descarga busca `processed_data` y luego `documentos_procesados`. El borrado solo apunta a esta última colección. Verificar la referencia original antes de cualquier limpieza.

**Referencias del repositorio** `back/src/routes/ingesta.js`, `microservices/ingestion/main.py` y `Sections-adm/Ingesta.jsx`.

## T08 · Microservicio de preprocesamiento

### T08.01 · Contrato y resolución del origen

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 8.1 · Microservicio de preprocesamiento · `7bd9c5f`

`POST` `/api/preprocessing/procesar` exige `documento_id` y `config_name`. Express resuelve `documentos.mongo_ref` y cambia los nombres `target` y `drop_cols` por `target_column` y `drop_columns`. Enviar siempre `task_type`. Si falta, la API transmite `general` a Python y registra `clustering` en SQL.

### T08.02 · Transformaciones en orden de ejecución

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 8.2 · Microservicio de preprocesamiento · `7bd9c5f`

**Selección.** El servicio valida el ObjectId, lee las filas sin `_id` ni `dataset_id` y elimina las columnas solicitadas. Ignora nombres inexistentes. Si el objetivo se excluyó o su nombre no coincide, el vector queda ausente.

**Objetivo.** Extrae la columna antes de transformar las características. En clasificación o con objetivo textual convierte los valores a cadenas y aplica LabelEncoder. Para un objetivo numérico de predicción sustituye nulos por cero.

**Características.** Cada columna de tipo objeto obtiene su propio codificador. Un nulo convertido a texto puede convertirse en categoría. Se sustituyen por cero los nulos restantes y se conserva el orden de `feature_names`. Los códigos categóricos no expresan distancias semánticas.

**Diagrama 08-proceso** · Preparación y registro de una versión procesada.

### T08.03 · Salida verificable

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 8.3 · Microservicio de preprocesamiento · `7bd9c5f`

`features_data` contiene una fila por observación. Cada fila debe tener tantas entradas como nombres de variables. Si existe `target_data`, su longitud debe coincidir con el número de filas. `mappings` y `target_mapping` conservan las correspondencias. El tamaño comunicado procede de una serialización Parquet en memoria y puede diferir del tamaño real en MongoDB.

**Referencias del repositorio** `back/src/routes/preprocessing.js` y `microservices/preprocessing/main.py`.

## T09 · Arquitectura del entrenamiento de modelos

### T09.01 · Ejecución interactiva

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 9.1 · Arquitectura del entrenamiento de modelos · `7bd9c5f`

El navegador envía `datasetId`, `algorithm` y un diccionario `config`. Las tareas supervisadas agregan `testSize` como fracción reservada para prueba. El selector del 80 % de entrenamiento produce 0,2. Predicción requiere además `targetColumn`. Usar el ObjectId del conjunto procesado para evitar ambigüedad entre configuraciones homónimas.

**Diagrama 09-eventos** · Flujo normal del monitor. Un error puede interrumpirlo antes de escribir resultados.

### T09.02 · Interpretación del progreso

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 9.2 · Arquitectura del entrenamiento de modelos · `7bd9c5f`

El estimador se ajusta antes de generar los pasos visuales. Predicción simula una curva de pérdida en 20 pasos. Clasificación interpola cinco valores hasta la exactitud final. Clustering reparte su indicador en ocho pasos. Estos eventos sirven a la animación de la interfaz. Para evaluar el ajuste se utilizan las métricas finales.

### T09.03 · Registro persistente

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 9.3 · Arquitectura del entrenamiento de modelos · `7bd9c5f`

**Diagrama 09-estados** · Estados del historial cuando se consigue registrar la solicitud.

El guardado admite ejecución independiente del monitor. Si falla el alta del registro, el controlador registra el error y sigue con el modelo. Una interrupción entre el inicio y la actualización final puede dejar RUNNING. Verificar la versión antes de repetir la operación.

**Referencias del repositorio** `front/src/services/ModelosService.js`, `back/src/routes/modelos.js` y generadores de los tres servicios.

## T10 · Microservicio de predicción numérica

### T10.01 · Entradas y selección de variables

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 10.1 · Microservicio de predicción numérica · `7bd9c5f`

`POST` `/api/train-stream` admite `datasetId` o la referencia alternativa `filename`. Resuelve el documento en `processed_data`, reconstruye el DataFrame y toma `target_data` si contiene valores. La ruta interactiva puede extraer la columna objetivo del DataFrame si el vector no está disponible. Antes del ajuste se seleccionan variables numéricas.

| **Algoritmo** | **Construcción del estimador** |
| --- | --- |
| `lr` | LinearRegression calcula la respuesta continua mediante ajuste lineal. Es la rama de regresión cuando no se selecciona bosque ni Ridge. |
| `ridge` | Ridge recibe `alpha` como número real. El valor predeterminado es 1. Registrar el valor junto al escalador para comparar ejecuciones. |
| `rf` | RandomForestRegressor recibe `n_estimators` y semilla 42. Si se omite el parámetro se construyen 100 árboles. |

### T10.02 · Evaluación y resultado del monitor

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 10.2 · Microservicio de predicción numérica · `7bd9c5f`

El monitor ajusta StandardScaler con todas las filas antes de la partición. Usa `train_test_split` con semilla 42 y reserva por defecto el 20 % de las filas. El resultado final incluye tiempo, MSE, MAE y R². `scatter_data` contiene como máximo 200 pares de prueba redondeados a dos decimales. Las métricas se calculan sobre la partición completa de prueba.

El MSE es la media de los cuadrados de los errores y el MAE es la media de sus valores absolutos. En ambos casos el error es el valor real menos el predicho.

El MAE conserva las unidades del objetivo. El MSE amplifica los errores grandes. Un R² negativo indica que el ajuste rinde peor que predecir la media del conjunto evaluado cuando el objetivo varía.

### T10.03 · Evaluación de guardado y archivo final

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 10.3 · Microservicio de predicción numérica · `7bd9c5f`

`POST` `/save_model` separa los datos antes de ajustar el escalador de evaluación. Después calcula las métricas, reajusta escalador y estimador con todas las filas y escribe `pred_<uuid>.joblib`. Conserva `model`, `scaler`, `feature_names` y `mappings`. El artefacto final incorpora las filas que se habían reservado para evaluar. Utilizar datos externos para una comprobación independiente.

**Referencias del repositorio** `microservices/prediction/main.py`, funciones `training_generator` y `save_model_endpoint`.

## T11 · Microservicio de clasificación

### T11.01 · Preparación de predictores y clases

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 11.1 · Microservicio de clasificación · `7bd9c5f`

`POST` `/api/classify-stream` lee `features_data` y `target_data`. El generador descarta nombres que contienen «id» o «código» si queda al menos una columna. La coincidencia opera por subcadena y puede afectar a variables legítimas. Revisar la lista efectiva incluso si el usuario ya excluyó los identificadores.

Se estandariza la matriz completa y se codifican las etiquetas con LabelEncoder. La partición interactiva utiliza semilla 42. Al guardar, el servicio convierte las clases a cadenas y estratifica cuando hay varias clases. Una clase con una sola observación o un conjunto de prueba demasiado pequeño puede impedir el guardado.

| **Clave** | **Configuración del clasificador** |
| --- | --- |
| `rf` | RandomForestClassifier admite cantidad de árboles y profundidad máxima. Usar un valor nulo para dejar la profundidad sin límite. |
| `svm` | SVC activa probabilidades y acepta `C` y `kernel`. La interfaz ofrece `linear`, `rbf` y `poly`. |
| `knn` | KNeighborsClassifier usa `n_neighbors`. La cantidad de vecinos debe ser compatible con las filas disponibles para el ajuste. |
| `lr` | LogisticRegression recibe `max_iter` y `C`. En clasificación la clave `lr` selecciona regresión logística. |

### T11.02 · Métricas y matriz de confusión

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 11.2 · Microservicio de clasificación · `7bd9c5f`

La exactitud es la fracción de aciertos. La matriz cruza clases verdaderas por fila y predicciones por columna. Su diagonal contiene aciertos. La precisión mide aciertos entre las predicciones de una clase y la sensibilidad entre los casos reales de esa clase. F1 calcula su media armónica.

El monitor pondera precisión, sensibilidad y F1 por frecuencia de clase. El guardado usa promedios macro, con el mismo peso para cada clase. Las dos salidas pueden diferir aun con idénticas predicciones.

### T11.03 · Persistencia y decodificación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 11.3 · Microservicio de clasificación · `7bd9c5f`

El archivo `clf_<uuid>.joblib` incluye `label_encoder` y `feature_names_in`. El codificador aprende las etiquetas presentes en el vector procesado. Si esas etiquetas eran códigos de preprocesamiento, la transformación inversa puede devolver códigos. Consultar `target_mapping` para recuperar las categorías originales.

**Referencias del repositorio** `microservices/clasificacion/main.py` y `microservices/inferencia/main.py`.

## T12 · Microservicio de clustering

### T12.01 · Ajuste y proyección

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 12.1 · Microservicio de clustering · `7bd9c5f`

El servicio recupera las variables sin utilizar una columna objetivo. StandardScaler produce la matriz de ajuste. El generador calcula PCA con dos componentes para representar los puntos en pantalla. Se necesitan al menos dos observaciones y dos variables para esa proyección. La agrupación utiliza el espacio escalado completo.

| **Método** | **Parámetros y resultado** |
| --- | --- |
| K-Means | `clustersK` fija el número de centroides y `maxIter` limita las iteraciones. Usa semilla 42 e inicialización `n_init="auto"`. La inercia suma distancias cuadráticas a los centroides. |
| DBSCAN | `eps` define el radio y `minSamples` la densidad mínima. La etiqueta negativa -1 identifica ruido. El campo visual `inertia` equivale a cien veces la cantidad de puntos de ruido. |
| GMM | GaussianMixture interpreta `clustersK` como cantidad de componentes. El campo `inertia` contiene el criterio BIC del ajuste. |

### T12.02 · Evaluación y muestras visuales

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 12.2 · Microservicio de clustering · `7bd9c5f`

La silueta compara cohesión y separación. Valores mayores indican grupos mejor separados según esta medida. Davies-Bouldin favorece valores menores. El monitor calcula ambas cuando detecta más de un grupo, limita la muestra de silueta a 2 000 observaciones y puede incluir puntos de ruido en el cálculo.

El guardado de DBSCAN excluye el ruido para calcular índices internos y registra `n_noise` y `noise_ratio`. Cuando la partición lo permite añade Calinski-Harabasz. Un índice ausente puede indicar que la partición no admite su cálculo. Los indicadores llamados `inertia` tienen significados distintos entre algoritmos.

### T12.03 · Etiquetas y reutilización

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 12.3 · Microservicio de clustering · `7bd9c5f`

`scatter_data` contiene hasta 1 000 puntos PCA. La vista etiquetada incluye hasta 200 filas y asocia etiquetas por posición. El guardado conserva `cluster_names` y el algoritmo. Para DBSCAN incluye además `X_train_dbscan` e `y_train_dbscan`. Estos datos forman parte del artefacto y deben incluirse en la política de acceso y respaldo.

**Referencias del repositorio** `microservices/clustering/main.py`, `clustering_generator` y `save_model_endpoint`.

## T13 · Gestión y versionamiento de modelos

### T13.01 · Identidad de modelos y versiones

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 13.1 · Gestión y versionamiento de modelos · `7bd9c5f`

`POST` `/api/modelos/guardar` registra una ejecución y busca el modelo por `nombre`. Si encuentra una coincidencia reutiliza el primer identificador. Si falta, inserta nombre, tipo y propietario. La consulta no distingue autor ni tipo de tarea y el esquema carece de unicidad sobre el nombre. Usar nombres inequívocos y comprobar el tipo antes de añadir versiones.

**Diagrama 13-guardar** · Guardado correcto. Python escribe el archivo y los metadatos antes del COMMIT.

### T13.02 · Consistencia y recuperación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 13.2 · Gestión y versionamiento de modelos · `7bd9c5f`

La versión usa el prefijo `v.` y la marca temporal en milisegundos de `Date.now()`. La clave operativa es `versiones_modelos.id`. La columna `modelo_uri` apunta al archivo Joblib, mientras `mongo_ref` apunta a `model_metadata`. Las tres familias de modelos comparten el volumen montado en `/app/models_storage`.

La transacción SQL abarca la selección o creación del modelo y la inserción de la versión. Una reversión deja intactos los archivos y documentos creados por Python. La actualización del historial ocurre después del COMMIT. Si falla, comprobar el catálogo y el archivo antes de iniciar otro guardado.

### T13.03 · Consulta y trazabilidad

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 13.3 · Gestión y versionamiento de modelos · `7bd9c5f`

`disponibles` devuelve versiones ordenadas por fecha descendente y admite `tipo`. `training-runs` filtra por tarea, estado, texto y fechas. Para distinguir algoritmos dentro de una tarea, revisar `hyperparams.algorithm`. La columna `algoritmo` del registro recibe el tipo de tarea.

**Referencias del repositorio** `back/src/routes/modelos.js` y `front/src/components/Sections-adm/HistoryModels.jsx`.

## T14 · Microservicio de inferencia

### T14.01 · Cómo se alinea el archivo de inferencia cuando faltan columnas o hay categorías desconocidas

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 14.1 · Microservicio de inferencia · `7bd9c5f`

Express consulta `modelo_uri`, `mongo_ref` y `tipo_problema` mediante la versión. Envía `file`, `x-model-path` y `x-mongo-ref` al endpoint de la tarea. Python resuelve la ruta, comprueba su existencia y carga el diccionario Joblib. Restringir la escritura a productores de confianza y verificar que la ruta resuelta pertenece al volumen autorizado antes de deserializar.

`apply_mappings` convierte categorías desconocidas a cero. `align_features` agrega columnas faltantes con cero, descarta columnas adicionales y ordena las restantes según el artefacto. El escalador guardado transforma la matriz. Una respuesta satisfactoria puede ocultar diferencias de esquema. Comparar encabezados y categorías antes del envío.

### T14.02 · Resultados y persistencia

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 14.2 · Microservicio de inferencia · `7bd9c5f`

| **Tarea** | **Columnas añadidas a cada registro** |
| --- | --- |
| Predicción | `Valor_Predicho` con dos decimales. |
| Clasificación | `Predicción` tras aplicar la transformación inversa y `Confianza` cuando se obtienen probabilidades. |
| Clustering | `ID_Grupo` y `Predicción` con el nombre asignado o una etiqueta de grupo. K-Means y GMM predicen directamente. DBSCAN asigna la etiqueta del vecino de entrenamiento más cercano mediante KNN con un vecino. |

El servicio persiste `details` y devuelve hasta 100 filas en `preview` junto con `total_rows` y `mongo_id`. Si falla la escritura documental puede devolver un identificador nulo. Express guarda el enlace en SQL con el usuario recibido o, en su ausencia, el identificador 1. Corregir esta atribución antes de utilizar el historial como evidencia de autoría.

### T14.03 · Recuperación de una inferencia

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 14.3 · Microservicio de inferencia · `7bd9c5f`

**Diagrama 14-inferir** · Ejecución y recuperación posterior por identificador SQL.

La primera solicitud resuelve la versión en PostgreSQL. Tras ejecutar Python, Express inserta una fila en `inferencias`. La segunda solicitud usa el identificador de esa fila, aplica la comprobación de propiedad y traduce `mongo_detail_ref` a la referencia que recibe FastAPI.

**Control de integridad.** Comparar `total_rows` con la cantidad de entradas de `details`. Para 125 registros válidos, esperar 100 en la respuesta inmediata y 125 en el documento. La pantalla de predicción exporta su estado `results`, poblado por la vista previa. Para recuperar todas las filas usar el historial.

**Compatibilidad del archivo.** El lector CSV de inferencia usa el separador predeterminado de pandas. Un archivo con punto y coma aceptado por el detector de ingesta puede convertirse en una sola columna durante la inferencia. Comprobar el número de columnas antes de aceptar resultados.

**Referencias del repositorio** `back/src/routes/modelos.js`, `microservices/inferencia/main.py` e `InferencePrediction.jsx`.

## T15 · Integración del asistente conversacional

### T15.01 · Identidad y ciclo de vida de la conversación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 15.1 · Integración del asistente conversacional · `7bd9c5f`

`ChatWidget` coordina la ventana, la lista de conversaciones, el área de mensajes y el control de entrada. `dscienceAuthBridge.js` lee el perfil y el token comunes. El modo invitado mantiene mensajes temporales en el navegador. Un token no válido en la ruta de conversación se trata como ausencia de autenticación.

Al consultar el listado autenticado, el servidor crea una conversación de bienvenida si es necesario. Ordena los chats por actualización descendente. La creación, el cambio de título y la lectura de mensajes operan con la identidad de sesión. El envío consulta primero a Ollama y luego verifica la conversación antes de persistir los mensajes del usuario y el asistente.

**Diagrama 15-chat** · Consulta del catálogo y envío de una pregunta.

### T15.02 · Selección del modelo y tratamiento del contexto

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 15.2 · Integración del asistente conversacional · `7bd9c5f`

El adaptador conserva elementos con rol y contenido textual. Agrega la pregunta únicamente si el último mensaje del usuario no coincide con ella. El contexto procede del historial enviado por el cliente. La solicitud usa `stream:` `false` con espera máxima de 120 segundos. El listado de modelos dispone de 30 segundos.

Los alias GPT-4o, GPT-4 Turbo y Llama 3 se resuelven a `llama3.2:latest`. Mistral y Qwen se traducen a `mistral:latest` y `qwen2.5:latest`. Los demás identificadores pasan directamente a Ollama. Comprobar el nombre efectivo en el catálogo instalado antes de diagnosticar una respuesta vacía.

**Referencias del repositorio** `back/src/routes/assistant.js`, `back/src/services/ollama.service.js` y `front/src/components/Assistant/`.

## T16 · APIs y contratos de comunicación

### T16.01 · Convenciones de la API de aplicación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 16.1 · APIs y contratos de comunicación · `7bd9c5f`

La base pública de producción es `/api`. En desarrollo el cliente usa `http://localhost:3000/api`. Para JSON enviar `Content-Type:` `application/json`. Para multipart permitir que el cliente genere el delimitador. En rutas autenticadas enviar el token en `Authorization` con esquema Bearer. El anexo E enumera métodos, entradas y salidas.

### T16.02 · Ejemplo reproducible de preparación y ajuste

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 16.2 · APIs y contratos de comunicación · `7bd9c5f`

Supóngase un documento SQL 17 con columnas `id`, `mes`, `capacidad` y `ocupacion`. Sustituir los valores de ejemplo por identificadores devueltos por el entorno. Enviar el primer cuerpo a `POST` `/api/preprocessing/procesar`.

```json
{
  "documento_id": 17, "config_name": "ocupacion_v1",
  "target": "ocupacion", "drop_cols": ["id"],
  "task_type": "prediction"
}
```

Usar el valor de `id_procesado` como `datasetId` de `POST` `/api/modelos/prediction`. El valor de `testSize` se expresa como proporción.

```json
{
  "datasetId": "<id_procesado>", "algorithm": "ridge",
  "targetColumn": "ocupacion", "testSize": 0.2,
  "config": {"alpha": 1.0}
}
```

Para `POST` `/api/modelos/guardar`, mover los parámetros del ajuste dentro de `config`. Enviar el identificador del usuario de la sesión y revisar la versión devuelta.

```json
{
  "task_type": "prediction", "nombreModelo": "Ocupacion",
  "datasetId": "<id_procesado>", "usuario_id": 2,
  "config": {"algorithm": "ridge", "targetColumn": "ocupacion",
             "testSize": 0.2, "alpha": 1.0}
}
```

La respuesta incluye `run_id` y `version`. Para inferir, enviar `version.id` como campo `version_id`, junto con `usuario_id` y el archivo `file`. El archivo debe contener `mes` y `capacidad` con los mismos nombres y unidades.

### T16.03 · Endpoints internos de FastAPI

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 16.3 · APIs y contratos de comunicación · `7bd9c5f`

| **Servicio** | **Operación** | **Contrato** |
| --- | --- | --- |
| Ingesta | `POST` `/ingest` | Archivo multipart. Devuelve `mongo_id`, `columns` y `rows`. |
| Preparación | `POST` `/process` | `dataset_id`, `config_name`, `target_column`, `drop_columns`, `task_type`. Devuelve `processed_id`, dimensiones y tamaño. |
| Predicción | `POST` `/api/train-stream` | Configuración de regresión. Emite pérdida visual, métricas y pares real/predicho. |
| Clasificación | `POST` `/api/classify-stream` | Configuración de clasificación. Emite exactitud y matriz de confusión. |
| Clustering | `POST` `/api/cluster-stream` | Configuración de agrupamiento. Devuelve métricas, coordenadas y etiquetas. |
| Cada entrenador | `POST` `/save_model` | `datasetId`, `config` y, según el servicio, `cluster_names`. Devuelve URI, metadatos y métricas. |
| Inferencia | POST `/predict/{tipo}` | Sustituir el tipo por `prediction`, `classification` o `clustering`. Multipart y ruta del modelo en cabecera. |
| Inferencia | GET `/api/inference-detail/{mongo_id}` | ObjectId del detalle. Respuesta con `ok` y `data`. |
| Inferencia | `GET` `/health` | Disponibilidad del proceso Python. |

### T16.04 · Eventos y códigos de respuesta

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 16.4 · APIs y contratos de comunicación · `7bd9c5f`

El cliente usa Fetch sobre POST. TextDecoder conserva la continuidad entre fragmentos. Cada bloque comienza por `data:` y termina con dos saltos de línea. El lector retiene el último fragmento incompleto y procesa el JSON de los bloques completos. Un cierre sin `completed` ni `error` debe tratarse como resultado indeterminado.

| **Código** | **Interpretación y comprobación** |
| --- | --- |
| 200, 201, 204 | Respuesta habitual, alta de usuario y borrado de usuario, respectivamente. Algunos servicios devuelven `ok:` `false` dentro de HTTP 200. |
| 400, 401, 403 | Entrada inválida, identidad ausente o rechazada, y operación denegada. Revisar el contrato propio de cada ruta. |
| 404, 422 | Recurso inexistente o validación del esquema FastAPI. El intermediario puede transformar el estado original. |
| 500 | Consultar error interno y servicio de origen. Evitar repetir escrituras sin revisar el historial. |

**Referencias del repositorio** `back/src/routes/`, `microservices/*/main.py` y `front/src/services/ModelosService.js`.

## T17 · Instalación y configuración del entorno

### T17.01 · Requisitos y preparación del host

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 17.1 · Instalación y configuración del entorno · `7bd9c5f`

Usar un host con Docker Engine, complemento Compose, acceso a los registros y almacenamiento persistente. Los manifiestos solicitan GPU para Ollama. Desarrollo reserva dispositivos NVIDIA y producción declara `gpus:` `all`. Verificar que Docker puede asignarlos. Para CPU se requiere una variante de Compose que retire la solicitud de GPU.

El repositorio carece de mínimos medidos de RAM y almacenamiento. Dimensionar el host con el tamaño de los archivos, las copias en memoria, las matrices procesadas, los trabajadores Python concurrentes y el modelo de lenguaje elegido. Para un despliegue en contenedores no hace falta instalar Node.js ni Python en el host.

Desde la carpeta que contiene el repositorio, comprobar revisión y validación de los manifiestos. Si se parte de otra copia, sustituir la ruta por su ubicación real.

```bash
cd dscience-platform
git rev-parse --short HEAD
docker version
docker compose version
docker compose -f docker-compose.dev.yml config -q
docker compose -f docker-compose.yml config -q
```

### T17.02 · Preparación de configuración y credenciales

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 17.2 · Instalación y configuración del entorno · `7bd9c5f`

1. Preparar copias privadas de `.env.dev` y `.env.prod` en el entorno de instalación. Sustituir los secretos distribuidos, restringir permisos y evitar incorporar los valores a informes o commits. Revisar las claves efectivamente leídas en el anexo B.

2. Mantener `POSTGRES_HOST=postgres` dentro de la red y configurar base, usuario y contraseña de forma coherente para PostgreSQL y Express. Confirmar el destino de `MONGO_URI` y la base del asistente.

3. Configurar `JWT_ACCESS_SECRET` y, si procede, `JWT_ACCESS_TTL`. Revisar `OLLAMA_URL` y el origen público. El navegador necesita una URL alcanzable desde el equipo cliente.

4. Revisar los archivos de React antes de construir. En producción `front/Dockerfile` copia `.env.production` durante la compilación. Un cambio posterior de variables en el contenedor Nginx no recompila el paquete.

### T17.03 · Inicialización controlada de desarrollo

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 17.3 · Instalación y configuración del entorno · `7bd9c5f`

Ejecutar en un host aislado con puertos restringidos. Mantener el mismo nombre de proyecto Compose durante toda la operación para reutilizar los volúmenes. Los comandos siguientes usan la variable de entorno estándar de Compose para seleccionar el manifiesto.

```bash
export COMPOSE_FILE=docker-compose.dev.yml
docker compose build
docker compose up -d postgres mongo ollama
docker compose exec postgres sh -c \
  'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
docker compose exec mongo mongosh --quiet --eval 'db.runCommand({ping:1})'
docker compose exec ollama ollama pull llama3.2:latest
docker compose exec ollama ollama list
```

Esperar a que PostgreSQL acepte conexiones. El archivo `init.sql` crea la extensión, tablas, roles y cuenta inicial al inicializar un directorio de datos vacío. Con volúmenes existentes, revisar el esquema y aplicar migraciones controladas. Recrear el contenedor no vuelve a ejecutar la inicialización.

### T17.04 · Cuenta inicial y verificación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 17.4 · Instalación y configuración del entorno · `7bd9c5f`

Antes de habilitar acceso externo, reemplazar la contraseña inicial desde una sesión administrativa aislada. La edición con nueva contraseña genera un hash. En instalaciones heredadas respaldar la base antes de migrar claves con `node` `src/scripts/hash_passwords.js` en el backend. La migración conserva la clave original y por sí sola no corrige una contraseña conocida.

```bash
docker compose up -d
docker compose ps
curl -fsS http://localhost:3000/api/health
curl -fsS http://localhost:8010/health
curl -fsS http://localhost:3000/api/assistant/models
```

Abrir `http://localhost:8081`. Verificar inicio de sesión, respuesta del catálogo, carga de un CSV de prueba, creación de una versión e inferencia. Confirmar que el identificador del modelo persiste tras reiniciar el servicio de inferencia. Los comandos de comprobación requieren curl y un servicio listo.

**Referencias del repositorio** `docker-compose.dev.yml`, `back/src/db/init.sql`, `front/Dockerfile` y `back/src/scripts/hash_passwords.js`.

## T18 · Infraestructura y despliegue

### T18.01 · Topología de desarrollo

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 18.1 · Infraestructura y despliegue · `7bd9c5f`

Los trece servicios de desarrollo comparten `dscience-net`. El frontend usa `Dockerfile.dev`, instala dependencias con npm y ejecuta el servidor de desarrollo. El backend usa nodemon. Los directorios locales se montan sobre `/app` y se reserva un volumen separado para `node_modules`. Los servicios Python requieren reconstrucción para incorporar cambios copiados en sus imágenes.

**Diagrama 18-desarrollo** · Desarrollo en un host. Se muestran las conexiones principales y los puertos web publicados.

### T18.02 · Herramientas y dependencias de arranque

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 18.2 · Infraestructura y despliegue · `7bd9c5f`

Conectar pgAdmin al servidor `postgres` en el puerto interno 5432. Mongo Express usa `mongo` en 27017. Ambos paneles están destinados a una red controlada. La declaración `depends_on` de desarrollo ordena la creación y permite que una dependencia siga inicializándose al arrancar el cliente.

Los dos manifiestos comparten nombres explícitos de contenedor y algunos puertos. Utilizar hosts separados o revisar nombres, puertos y volúmenes antes de ejecutar ambos entornos a la vez. El anexo C identifica los puertos del host y los internos.

### T18.03 · Producción en un nodo

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 18.3 · Infraestructura y despliegue · `7bd9c5f`

La compilación de React usa Node 20 y `npm` `ci`. La etapa final copia el resultado a Nginx. El bloque `location` `/` conserva la navegación SPA y `/api/` reenvía a `dscience-back:3000`. El manifiesto publica HTTP y el puerto del backend. La terminación TLS requiere configuración adicional en el entorno de destino.

**Diagrama 18-produccion** · Producción con Nginx, API, servicios analíticos y recursos persistentes.

### T18.04 · Construcción, puesta en servicio y actualización

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 18.4 · Infraestructura y despliegue · `7bd9c5f`

Las imágenes Python instalan los requisitos de cada servicio y ejecutan Gunicorn con cuatro trabajadores Uvicorn y tiempo de espera de 120 segundos. Verificar límites de carga, tiempos de espera y almacenamiento intermedio de eventos en todo proxy intermedio.

```bash
export COMPOSE_FILE=docker-compose.yml
docker compose config -q
docker compose up -d --build
docker compose ps
curl -fsS http://localhost/api/health
docker compose exec ollama ollama list
```

El backend espera la salud de PostgreSQL y el inicio de MongoDB y Ollama. Verificar por separado la disponibilidad de los seis servicios y descargar el modelo si el catálogo está vacío. Aplicar los controles del capítulo 5 antes de publicar.

Para actualizar, respaldar los datos, registrar la revisión y las imágenes actuales, reconstruir los servicios afectados y repetir la prueba integral. Un reinicio reutiliza la imagen existente. Si falla la validación, volver a la imagen previamente identificada y comprobar compatibilidad del esquema y los artefactos.

**Referencias del repositorio** `docker-compose.yml`, `docker-compose.dev.yml`, `front/nginx.conf` y Dockerfiles de servicio.

## T19 · Pruebas y validación

### T19.01 · Ejecución aislada de las suites

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 19.1 · Pruebas y validación · `7bd9c5f`

Usar una copia de trabajo destinada a pruebas y bases sin datos reales. En frontend, `App.test.js` aún busca el texto de ejemplo «learn react». Sustituir esa expectativa por rutas y acciones reales antes de usarla como criterio de aceptación. Jest carga `jest.setup.js` en el backend y ejecuta archivos bajo `back/test`.

```bash
(cd front && npm ci && CI=true npm test -- --watchAll=false)
(cd back && npm ci && npm test -- --coverage)
cd microservices
python3 -m venv .venv
. .venv/bin/activate
python -m pip install pytest httpx mongomock
for svc in ingestion preprocessing prediction clasificacion clustering
do
  python -m pip install -r "$svc/requirements.txt"
done
python -m pytest -q
cd ..
```

Las cinco suites Python usan clientes de prueba y sustitutos de MongoDB. Inferencia requiere una prueba adicional con artefactos reales. La prueba de roles de Jest monta rutas auxiliares. El caso de optimización menciona un endpoint ausente del enrutador actual. Un informe histórico de cobertura no acredita el comportamiento de la revisión instalada.

### T19.02 · Prueba integral de aceptación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 19.2 · Pruebas y validación · `7bd9c5f`

1. Importar las cinco solicitudes de `postman/collections/New Collection` en un entorno de prueba. Sustituir la dirección fija, credenciales, rutas de archivos e identificadores. Ejecutar login, ingesta, procesamiento, predicción e inferencia. Añadir el guardado del capítulo 16 antes de inferir.

2. Repetir con clasificación y clustering. Comparar dimensiones, métricas, versión y presencia del archivo. Enviar 125 registros y contrastar vista y detalle. Probar además objetivo ausente, esquema incorrecto y sesión expirada.

3. Registrar respuesta esperada, observada y versión de imagen. Comparar permisos efectivos por rol. Revisar cobertura por ramas y conservar resultados separados por entorno.

### T19.03 · Documentación automática

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 19.3 · Pruebas y validación · `7bd9c5f`

Ejecutar `doxygen` `Doxyfile` desde la raíz. El archivo recorre `front/src` y `back/src`. Confirmar `front/public/doxygen-static/html/index.html` y reconstruir el frontend para publicar la actualización en `/docs`.

**Referencias del repositorio** `front/src/App.test.js`, `back/test/`, `microservices/*/test_*.py` y `Doxyfile`.

## T20 · Operación, mantenimiento y diagnóstico

### T20.01-1 · Diagnóstico por síntoma en los servicios de D-Science

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 20.1 · Operación, mantenimiento y diagnóstico · `7bd9c5f`

La vista Home combina recuentos de datos, usuarios y versiones con la salida de Docker. El contador de modelos cuenta versiones. En ingesta, `pendientes` equivale al total de originales aun cuando ya tienen derivados. El inventario de Docker puede incluir contenedores del host ajenos al proyecto.

| **Síntoma** | **Comprobación y criterio de resolución** |
| --- | --- |
| Interfaz accesible, API sin respuesta | Comparar salud por Nginx y Express. Revisar la URL compilada, el nombre del destino y los registros de ambos contenedores. Una respuesta directa satisfactoria delimita el problema al trayecto del proxy. |
| Carga rechazada | Distinguir rechazo del proxy, formato de extensión y fallo de pandas. Revisar el consumo de memoria. Antes de repetir, cotejar `datasets` y `documentos` para detectar escrituras parciales. |
| Procesado ausente | Confirmar `task_type`, `mongo_ref`, número de variables y existencia de `processed_data`. Verificar que el objetivo siga presente tras excluir columnas. |
| Monitor detenido | Buscar un evento terminal, revisar tiempos de espera y comparar el flujo directo con el del proxy. Verificar la partición, el tamaño de cada clase y las dimensiones de PCA. |

### T20.01-2 · Monitoreo y localización de fallos · Guardado, chat y estadísticas de infraestructura

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 20.1 · Operación, mantenimiento y diagnóstico · `7bd9c5f`

| **Síntoma** | **Comprobación y criterio de resolución** |
| --- | --- |
| Guardado fallido | Consultar `run_id`, `error_message`, versiones del mismo nombre y ruta del archivo. Si existe versión, verificar su integridad antes de reintentar. |
| Inferencia incompleta | Comparar `preview`, `total_rows`, `mongo_detail_ref` y `details`. Revisar ruta montada, columnas y versiones de scikit-learn y Joblib. |
| Chat sin respuesta | Verificar `ollama` `list`, memoria de GPU, catálogo y conectividad desde Express. Distinguir un modelo ausente de un fallo de persistencia en la base de chat. |
| Estadísticas vacías | Comprobar Docker CLI, disponibilidad del socket y permisos autorizados. Evitar ampliar los permisos globales para resolver el síntoma. |

### T20.02 · Respaldo coordinado

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 20.2 · Operación, mantenimiento y diagnóstico · `7bd9c5f`

Procedimiento propuesto para el manifiesto de producción. No hay una tarea automática de respaldo declarada. Bloquear temporalmente las escrituras, esperar a que concluyan los trabajos y mantener el mismo punto de corte entre bases y archivos. Confirmar espacio disponible, herramientas de volcado y destino protegido.

```bash
export COMPOSE_FILE=docker-compose.yml
umask 077
destino=$(mktemp -d "$HOME/dscience-respaldo.XXXXXXXX")
docker compose exec -T postgres sh -c \
  'pg_dump -Fc -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$destino/sql.dump"
docker compose exec -T mongo mongodump --archive > "$destino/mongo.bin"
docker compose exec -T back tar -C /app/models_storage -cf - . \
  > "$destino/modelos.tar"
docker compose exec -T ollama ollama list > "$destino/catalogo.txt"
docker compose images > "$destino/imagenes.txt"
```

Comprobar el estado de salida de cada comando. Verificar que los archivos sean legibles antes de reanudar escrituras. El volcado MongoDB cubre las bases de análisis y chat. El catálogo de Ollama contiene nombres, no pesos. Si se necesita reproducir los pesos exactos, respaldar también `ollama_data` con el servicio detenido. Conservar configuración y secretos por separado bajo control de acceso.

### T20.03 · Restauración de prueba

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § 20.3 · Operación, mantenimiento y diagnóstico · `7bd9c5f`

En un host aislado con volúmenes vacíos, preparar la misma revisión y el mismo montaje. Arrancar solo PostgreSQL y MongoDB. Crear una base SQL vacía separada del esquema inicial. Los comandos suponen que `destino` apunta a la copia trasladada al host de prueba.

```bash
docker compose exec -T postgres sh -c \
  'createdb -U "$POSTGRES_USER" recuperacion'
docker compose exec -T postgres sh -c \
  'pg_restore -e -U "$POSTGRES_USER" -d recuperacion' < "$destino/sql.dump"
docker compose exec -T mongo mongorestore --archive < "$destino/mongo.bin"
docker compose run --rm --no-deps -T back \
  tar -C /app/models_storage -xf - < "$destino/modelos.tar"
```

Apuntar el backend de prueba a `recuperacion` y levantar los servicios. Verificar recuentos, historial, chats y una inferencia por familia. Registrar tiempos y referencias huérfanas. Mantener las copias originales hasta cerrar la validación.

**Referencias del repositorio** `back/src/routes/infradockers.js`, `ingesta.js`, `modelos.js` y volúmenes de `docker-compose.yml`.

## TA · Inventario de tecnologías y dependencias

### TA.01 · Dependencias directas de JavaScript

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § A.1 · Inventario de tecnologías y dependencias · `7bd9c5f`

Las versiones resueltas proceden de cada archivo de bloqueo. Las dependencias de desarrollo del servidor figuran en una fila separada.

| **Aplicación** | **Paquetes y versiones** |
| --- | --- |
| front | `@testing-library/dom` 10.4.1, `@testing-library/jest-dom` 6.8.0, `@testing-library/react` 16.3.0, `@testing-library/user-event` 13.5.0, `bootstrap` 5.3.8, `json2csv` 6.0.0-alpha.2, `lucide-react` 0.552.0, `papaparse` 5.5.3, `react` 19.1.1, `react-dom` 19.1.1, `react-router-dom` 7.13.1, `react-scripts` 5.0.1, `recharts` 3.1.2, `web-vitals` 2.1.4, `xlsx` 0.18.5 |
| back | `axios` 1.13.6, `bcrypt` 6.0.0, `cors` 2.8.5, `express` 4.22.1, `form-data` 4.0.5, `json2csv` 6.0.0-alpha.2, `jsonwebtoken` 9.0.3, `mongoose` 8.19.3, `multer` 2.1.1, `pg` 8.16.3 |
| back (pruebas y análisis) | `@eslint/js` 10.0.1, `eslint` 10.0.2, `globals` 17.4.0, `jest` 30.2.0, `nodemon` 3.1.10, `supertest` 7.2.2 |

### TA.02 · Dependencias Python por servicio

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § A.2 · Inventario de tecnologías y dependencias · `7bd9c5f`

| **Ámbito** | **Paquetes declarados** |
| --- | --- |
| Todos | fastapi, gunicorn, pandas, pymongo, uvicorn |
| clasificacion | joblib, numpy, openpyxl, pydantic, python-multipart, scikit-learn |
| clustering | joblib, numpy, openpyxl, pydantic, python-multipart, scikit-learn |
| inferencia | joblib, numpy, openpyxl, pydantic, python-multipart, scikit-learn, xgboost |
| ingestion | openpyxl, python-multipart |
| prediction | joblib, numpy, openpyxl, pydantic, python-multipart, scikit-learn, xgboost |
| preprocessing | pyarrow, pydantic, scikit-learn |

Una dependencia declarada no implica una opción en la interfaz. Por ejemplo, XGBoost está en dos manifiestos, pero el selector de predicción ofrece regresión lineal, Ridge y bosque aleatorio. Registrar `pip` `freeze` por imagen y conservar las etiquetas de construcción junto al artefacto.

**Referencias del repositorio** `front/package-lock.json`, `back/package-lock.json` y `microservices/*/requirements.txt`.

## TB · Diccionario de variables de entorno

### TB.01-1 · Variables activas · POSTGRES_HOST a REACT_APP_API_URL

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § B.1 · Diccionario de variables de entorno · `7bd9c5f`

Los manifiestos cargan `.env.dev` o `.env.prod` por servicio. Las entradas de `environment` de los servicios Python se definen en Compose. Los valores de React se incorporan al paquete distribuido al navegador. Reservar para el servidor todas las credenciales.

| **Variable** | **Lectura y uso** |
| --- | --- |
| `POSTGRES_HOST` | Host del pool de Express. El servicio interno es `postgres`. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Inicialización de la imagen PostgreSQL y conexión de la API. Cambiar el archivo de entorno no migra cuentas existentes. |
| `MONGO_URI` | Conexión MongoDB. Mongoose usa la base de la URI. Los servicios analíticos seleccionan `dscience_db`. |
| `JWT_ACCESS_SECRET` | Secreto compartido de firma y verificación. Configurarlo explícitamente para evitar discrepancias entre login y middleware. |
| `JWT_ACCESS_TTL`, `PORT` | Vigencia del JWT, por defecto `8h`, y puerto de Express, por defecto 3000. Revisar mapeos si se cambia. |
| `OLLAMA_URL` | Dirección de Ollama desde Express. Por defecto `http://ollama:11434`. |
| `MODELS_DIR` | Directorio de artefactos. En producción se fija en `/app/models_storage` para entrenamiento e inferencia. |
| `REACT_APP_API_URL` | Base HTTP del navegador. En producción usar `/api` con el proxy configurado. |

### TB.01-2 · Variables activas · NODE_ENV, CHOKIDAR_USEPOLLING a ME_CONFIG_BASICAUTH_USERNAME, ME_CONFIG_BASICAUTH_PASSWORD

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § B.1 · Diccionario de variables de entorno · `7bd9c5f`

| **Variable** | **Lectura y uso** |
| --- | --- |
| `NODE_ENV`, `CHOKIDAR_USEPOLLING` | Modo de ejecución y detección de cambios en desarrollo. |
| `PGADMIN_DEFAULT_EMAIL`, `PGADMIN_DEFAULT_PASSWORD` | Acceso inicial al panel pgAdmin de desarrollo. |
| `ME_CONFIG_MONGODB_SERVER`, `ME_CONFIG_MONGODB_PORT`, `ME_CONFIG_MONGODB_ENABLE_ADMIN` | Destino y modo de administración de Mongo Express. |
| `ME_CONFIG_BASICAUTH_USERNAME`, `ME_CONFIG_BASICAUTH_PASSWORD` | Credenciales del panel Mongo Express. |

### TB.02 · Claves declaradas sin el efecto esperado

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § B.2 · Diccionario de variables de entorno · `7bd9c5f`

`JWT_ACCESS_EXPIRES` difiere de `JWT_ACCESS_TTL`. `JWT_REFRESH_SECRET` y `JWT_REFRESH_EXPIRES` carecen de flujo de renovación. `PREDICTION_URL`, `CLASSIFICATION_URL`, `CLUSTERING_URL` e `INFERENCE_URL` no sustituyen las direcciones literales de `modelos.js`.

## TC · Servicios, contenedores y puertos

### TC.01-1 · Red y exposición · front a prediction_service

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § C.1 · Servicios, contenedores y puertos · `7bd9c5f`

La pareja host:contenedor indica un puerto publicado. Un número individual indica el puerto interno declarado con `expose`. Los servicios de la red se comunican por el puerto interno. La grafía `clasification_service` corresponde al nombre exacto de Compose.

| **Servicio Compose** | **Contenedor en producción** | **Desarrollo** | **Producción** |
| --- | --- | --- | --- |
| `front` | `dscience-front-prod` | 8081:3000 | 80:80 |
| `back` | `dscience-back` | 3000:3000 | 3000:3000 |
| `ollama` | `dscience-ollama` | 11434:11434 | 11434 |
| `postgres` | `dscience-postgres` | 5432:5432 | 5432 |
| `mongo` | `dscience-mongo` | 27017:27017 | 27017 |
| `ingestion_service` | `dscience-ingestion` | 8020:8000 | 8000 |
| `preprocessing_service` | `dscience-preprocessing` | 8005:8005 | 8005 |
| `prediction_service` | `dscience-prediction` | 8006:8006 | 8006 |

### TC.01-2 · Red y exposición · clustering_service a mongo-express

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § C.1 · Servicios, contenedores y puertos · `7bd9c5f`

| **Servicio Compose** | **Contenedor en producción** | **Desarrollo** | **Producción** |
| --- | --- | --- | --- |
| `clustering_service` | `dscience-clustering` | 8007:8007 | 8007 |
| `clasification_service` | `dscience-clasification` | 8008:8008 | 8008 |
| `inference_service` | `dscience-inferencia` | 8010:8010 | 8010 |
| `pgadmin` | `-` | 5050:80 | Ausente |
| `mongo-express` | `-` | 8082:8081 | Ausente |

En desarrollo, los nombres de frontend, backend, PostgreSQL y MongoDB son `dscience-front-dev`, `dscience-back-dev`, `dscience-postgres-dev` y `dscience-mongo-dev`. Los paneles auxiliares se llaman `dscience-pgadmin` y `dscience-mongo-express`.

### TC.02 · Volúmenes persistentes

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § C.2 · Servicios, contenedores y puertos · `7bd9c5f`

| **Volumen** | **Destino y consumidores** |
| --- | --- |
| `postgres_data` | `/var/lib/postgresql/data` en PostgreSQL. |
| `mongo_data` | `/data/db` en MongoDB. |
| `models_storage` | `/app/models_storage` en backend, predicción, clasificación, clustering e inferencia. |
| `ollama_data` | `/root/.ollama` en Ollama. |

El socket `/var/run/docker.sock` es un montaje del host. Los archivos SQL de inicialización también proceden del host. Una copia de los cuatro volúmenes no incluye esos archivos de configuración.

## TD · Diccionario de datos

### TD.01-1 · Tablas relacionales de PostgreSQL · rol a modelos

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § D.1 · Diccionario de datos · `7bd9c5f`

PK identifica la clave primaria, NN exige un valor y la flecha indica referencia externa. Las columnas sin restricción de nulidad admiten nulos salvo las claves primarias. El valor predeterminado de tiempo corresponde al instante de inserción.

| **Tabla** | **Definición de columnas y restricciones** |
| --- | --- |
| `rol` | id SERIAL PK · nombre VARCHAR(50) NN |
| `usuario` | id SERIAL PK · email VARCHAR(150) UNIQUE NN · nombre VARCHAR(150) NN · password VARCHAR(100) NN · rol_id INTEGER → rol(id) ON DELETE SET NULL · created_at TIMESTAMP DEFAULT now() |
| `documentos` | id SERIAL PK · titulo VARCHAR(255) · owner_id INTEGER → usuario(id) ON DELETE CASCADE · mongo_ref VARCHAR(255) · size BIGINT · creado_en TIMESTAMP DEFAULT now() |
| `datasets_procesados` | id SERIAL PK · documento_original_id INTEGER → documentos(id) ON DELETE CASCADE · nombre_configuracion VARCHAR(150) · target_column VARCHAR(100) · mongo_ref VARCHAR(255) · task_type VARCHAR(255) · size BIGINT · created_at TIMESTAMP DEFAULT now() |
| `modelos` | id SERIAL PK · nombre VARCHAR(255) · descripcion TEXT · tipo_problema VARCHAR(50) · owner_id INTEGER → usuario(id) ON DELETE SET NULL · created_at TIMESTAMP DEFAULT now() |

### TD.01-2 · Tablas relacionales de PostgreSQL · versiones_modelos a usuario_modelo

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § D.1 · Diccionario de datos · `7bd9c5f`

| **Tabla** | **Definición de columnas y restricciones** |
| --- | --- |
| `versiones_modelos` | id SERIAL PK · modelo_id INTEGER → modelos(id) ON DELETE CASCADE · version VARCHAR(50) · modelo_uri TEXT · mongo_ref VARCHAR(255) · created_at TIMESTAMP DEFAULT now() |
| `entrenamientos` | id SERIAL PK · modelo_id INTEGER → modelos(id) ON DELETE CASCADE · version VARCHAR(50) · documento_id INTEGER → documentos(id) ON DELETE CASCADE · estado VARCHAR(50) · mongo_id VARCHAR(255) · creado_en TIMESTAMP DEFAULT now() |
| `inferencias` | id SERIAL PK · version_modelo_id INTEGER → versiones_modelos(id) ON DELETE CASCADE · usuario_id INTEGER → usuario(id) ON DELETE CASCADE · mongo_detail_ref VARCHAR(255) · created_at TIMESTAMP DEFAULT now() |
| `usuario_modelo` | usuario_id INTEGER → usuario(id) ON DELETE CASCADE · modelo_id INTEGER → modelos(id) ON DELETE CASCADE · PK (usuario_id, modelo_id) |

### TD.02 · Historial de guardado

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § D.2 · Diccionario de datos · `7bd9c5f`

| **Tabla** | **Definición de columnas y restricciones** |
| --- | --- |
| `training_runs` | run_id BIGSERIAL PK · version_id BIGINT NULL · algoritmo TEXT NN · status TEXT NN · created_at TIMESTAMPTZ DEFAULT now() · started_at TIMESTAMPTZ · ended_at TIMESTAMPTZ · duration_sec NUMERIC · dataset_name TEXT · dataset_path TEXT · n_rows INTEGER · n_features INTEGER · target_column TEXT · hyperparams JSONB · metrics JSONB · request_payload JSONB · error_message TEXT · created_by TEXT |

### TD.03-1 · Colecciones documentales · datasets a model_metadata

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § D.3 · Diccionario de datos · `7bd9c5f`

Cada documento contiene un `_id`. Las referencias externas almacenadas como texto en SQL deben convertirse al tipo de identificador esperado por MongoDB.

| **Colección** | **Campos funcionales** |
| --- | --- |
| `datasets` | `filename`, `uploaded_at`, `total_rows`, `columns_detected`, `status`. Un documento por carga. |
| `raw_data` | `dataset_id` y pares de nombres y valores de cada fila original. |
| `processed_data` | `source_dataset_id`, `config_name`, `task_type`, `created_at`, `status`, `type`, `target_name`, `feature_names`, `features_data`, `target_data`, `mappings`, `target_mapping`, `shape` y `size`. |
| `analysis_results` | Resultados del flujo interactivo. Incluyen referencia al conjunto, algoritmo y configuración según el servicio. |
| `model_metadata` | `dataset_source_id`, `dataset_name`, `algorithm`, `parameters`, `created_at`, `type`, `metrics` y `duration_sec`. Clasificación añade `classes` y clustering `cluster_mapping`. |

### TD.03-2 · Colecciones documentales · inference_results a messages

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § D.3 · Diccionario de datos · `7bd9c5f`

| **Colección** | **Campos funcionales** |
| --- | --- |
| `inference_results` | `file_name`, `model_path`, `algorithm`, `created_at`, `total_rows` y arreglo `details`. |
| `chats` | `userId` de texto indexado, `title`, `pinned` y marcas de creación y actualización. |
| `messages` | `chatId` de tipo ObjectId indexado, `role` limitado a `user` o `assistant`, `content` y marcas de tiempo. |

En `model_metadata`, `dataset_source_id` representa el procesado como cadena. Para llegar al original resolver su ObjectId en `processed_data` y seguir `source_dataset_id` hasta `datasets`.

**Referencias del repositorio** `back/src/db/init.sql`, `back/src/models/Chat.js`, `Message.js` y escrituras PyMongo.

## TE · Matriz de endpoints y autenticación

### TE.01-1 · Sesión, administración y preparación · GET /api/health a PUT /api/usuarios/:id

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.1 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `GET /api/health` | Pública | Disponibilidad de Express. |
| `POST /api/auth/login` | Pública | email, password → token y user. |
| `GET /api/usuarios` | JWT válido | Usuarios y rol asociado. |
| `POST /api/usuarios` | JWT válido | nombre, email, rol, password → usuario. |
| `PUT /api/usuarios/:id` | JWT válido | Perfil y rol. Contraseña opcional. |

### TE.01-2 · Sesión, administración y preparación · DELETE /api/usuarios/:id a GET /api/ingesta/documentos

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.1 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `DELETE /api/usuarios/:id` | JWT válido | Elimina la cuenta. Respuesta 204. |
| `GET /api/usuarios/roles` | JWT válido | Catálogo de roles. |
| `GET /api/infra/docker-stats` | JWT válido | Inventario y estadísticas de Docker. |
| `POST /api/ingesta/upload` | JWT válido | Multipart file, usuario_id → documento y detalles. |
| `GET /api/ingesta/documentos` | JWT válido | Lista de originales. |

### TE.01-3 · Sesión, administración y preparación · GET /api/ingesta/documentosprocesados a GET /api/ingesta/documentos/:id/download

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.1 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `GET /api/ingesta/documentosprocesados` | JWT válido | Configuraciones, columnas objetivo y referencias. |
| `GET /api/ingesta/stats` | JWT válido | Totales de originales y procesados. |
| `GET /api/ingesta/documentos/:id/columnas` | JWT válido | Vector de nombres. |
| `GET /api/ingesta/documentos/:id/preview` | JWT válido | Filas originales sin claves internas. |
| `GET /api/ingesta/documentos/:id/download` | JWT válido | Archivo CSV reconstruido. |

### TE.01-4 · Sesión, administración y preparación · GET /api/ingesta/documentosprocesados/:id/download a POST /api/preprocessing/procesar

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.1 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `GET /api/ingesta/documentosprocesados/:id/download` | JWT válido | Documento JSON o CSV con format=csv. |
| `DELETE /api/ingesta/documentos/:id` | JWT válido | Baja del original y sus filas. |
| `DELETE /api/ingesta/documentosprocesados/:id` | JWT válido | Baja SQL. Revisar colección según capítulo 7. |
| `POST /api/preprocessing/procesar` | JWT válido | documento_id, config_name, target, drop_cols y task_type → id_procesado y detalles. |

### TE.02-1 · Modelos, inferencias y asistente · POST /api/modelos/prediction a GET /api/modelos/disponibles

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.2 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `POST /api/modelos/prediction` | Montaje de modelos independiente del middleware general | Ajuste supervisado de regresión. Flujo de eventos. |
| `POST /api/modelos/classification` | Montaje de modelos independiente del middleware general | Ajuste supervisado de clasificación. Eventos. |
| `POST /api/modelos/clustering` | Montaje de modelos independiente del middleware general | Agrupamiento y proyección. Eventos. |
| `POST /api/modelos/guardar` | Montaje de modelos independiente del middleware general | task_type, nombreModelo, datasetId, config, usuario_id y clusterNames opcional → versión y run_id. |
| `GET /api/modelos/disponibles` | Montaje de modelos independiente del middleware general | Filtro tipo opcional. Una fila por versión. |

### TE.02-2 · Modelos, inferencias y asistente · GET /api/modelos/stats a GET /api/modelos/inferencias

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.2 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `GET /api/modelos/stats` | Montaje de modelos independiente del middleware general | Total de versiones. |
| `POST /api/modelos/inferir` | Montaje de modelos independiente del middleware general | Multipart file, version_id y usuario_id → preview, total_rows y mongo_id. |
| `GET /api/modelos/training-runs` | Montaje de modelos independiente del middleware general | algoritmo, status, from, to, q, limit y offset. |
| `GET /api/modelos/training-runs/:run_id` | Montaje de modelos independiente del middleware general | Detalle, configuración, métricas y estado. |
| `GET /api/modelos/inferencias` | Montaje de modelos con identidad y rol declarados por el cliente | usuario_id, rol_id, limit y offset → historial. |

### TE.02-3 · Modelos, inferencias y asistente · GET /api/modelos/inferencias/:id/detalle a POST /api/assistant/chats

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.2 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `GET /api/modelos/inferencias/:id/detalle` | Montaje de modelos con identidad y rol declarados por el cliente | usuario_id, rol_id → detalle de MongoDB. |
| `GET /api/assistant/models` | Pública | Modelos disponibles en Ollama. |
| `POST /api/assistant/chat` | Autenticación opcional | message, model, history y chatId opcional → reply y chatId. |
| `GET /api/assistant/chats` | JWT válido | Conversaciones del usuario. |
| `POST /api/assistant/chats` | JWT válido | title → conversación nueva. |

### TE.02-4 · Modelos, inferencias y asistente · PATCH /api/assistant/chats/:chatId a GET /api/assistant/messages/:chatId

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § E.2 · Matriz de endpoints y autenticación · `7bd9c5f`

Las rutas describen el código de referencia. La gestión de usuarios corresponde al administrador. En producción, validar identidad, rol y propiedad en el servidor.

| Método y ruta | Acceso implementado | Entrada o respuesta principal |
| --- | --- | --- |
| `PATCH /api/assistant/chats/:chatId` | JWT válido | title → conversación renombrada. |
| `GET /api/assistant/messages/:chatId` | JWT válido | Mensajes de una conversación propia. |

Para las rutas de historial y detalle de inferencias, la identidad también puede viajar en `x-usuario-id` y `x-rol-id`. El rol 1 obtiene una vista global. Las demás consultas se filtran por autor. Sustituir esta confianza en datos del cliente por identidad validada en el servidor.

Los historiales usan por defecto 50 registros y desplazamiento cero. En el catálogo y en inferencia, el identificador operativo corresponde a la versión. El contrato de servicios internos se detalla en el capítulo 16.

**Referencias del repositorio** `back/server.js` y enrutadores de `back/src/routes/`.

## TF · Algoritmos, hiperparámetros y métricas

### TF.01 · Parámetros del servicio

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § F.1 · Algoritmos, hiperparámetros y métricas · `7bd9c5f`

Los valores corresponden a las ramas del servicio cuando se omiten parámetros opcionales. La interfaz puede enviar valores explícitos diferentes. En el monitor, `algorithm` está en el nivel superior. Al guardar, viaja dentro de `config`.

| **Tarea** | **Clave** | **Parámetros y valores por omisión** |
| --- | --- | --- |
| Predicción | `lr` | Regresión lineal sin parámetros adicionales. |
| Predicción | `ridge` | `alpha` = 1.0. |
| Predicción | `rf` | `n_estimators` = 100. |
| Clasificación | `lr` | `max_iter` = 1000, `C` = 1.0. |
| Clasificación | `rf` | `n_estimators` = 100, `max_depth` nulo. |
| Clasificación | `svm` | `C` = 1.0, `kernel` = linear. |
| Clasificación | `knn` | `n_neighbors` = 5. |
| Clustering | `kmeans` | `clustersK` = 3, `maxIter` = 100. |
| Clustering | `gmm` | `clustersK` = 3, `maxIter` = 100. |
| Clustering | `dbscan` | `eps` = 0.5, `minSamples` = 5. |

### TF.02 · Criterios para comparar ejecuciones

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § F.2 · Algoritmos, hiperparámetros y métricas · `7bd9c5f`

| **Indicador** | **Lectura operativa** |
| --- | --- |
| MSE y MAE | Preferir errores menores para el mismo objetivo, unidades y conjunto de prueba. Comparar ambos con una referencia común. |
| R² | Mayor es mejor para el mismo conjunto. Revisar variabilidad del objetivo y tamaño de prueba. |
| Exactitud y F1 | Comprobar la distribución de clases. Distinguir promedios ponderados del monitor y macro del guardado. |
| Silueta y Davies-Bouldin | Una silueta alta y un Davies-Bouldin bajo favorecen separación y cohesión. Revisar muestreo y exclusión de ruido. |
| Calinski-Harabasz | Comparar con iguales variables y observaciones. Valores mayores favorecen separación relativa. |
| Inercia, BIC y ruido | Interpretar por algoritmo. El valor visual para DBSCAN representa ruido multiplicado por cien. |

## TG · Comandos de operación y mantenimiento

### TG.01 · Selección del entorno y diagnóstico

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § G.1 · Comandos de operación y mantenimiento · `7bd9c5f`

Ejecutar desde la raíz. Elegir un manifiesto por sesión de terminal. Los ejemplos usan producción. Para desarrollo sustituir el archivo por `docker-compose.dev.yml`.

```bash
export COMPOSE_FILE=docker-compose.yml
docker compose config -q
docker compose config --services
docker compose ps -a
docker compose logs --tail=100 back inference_service
docker compose logs --since=15m prediction_service
docker compose exec ollama ollama list
docker compose exec back ls -lh /app/models_storage
```

### TG.02 · Consultas de comprobación

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § G.2 · Comandos de operación y mantenimiento · `7bd9c5f`

```bash
docker compose exec postgres sh -c \
  'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

En la consola SQL, verificar estados y detectar ejecuciones con referencia a una versión inexistente. Una fila sin versión durante un guardado en curso puede ser normal.

```sql
SELECT status, count(*) FROM training_runs GROUP BY status;
SELECT t.run_id, t.version_id, t.status
FROM training_runs t
LEFT JOIN versiones_modelos v ON v.id = t.version_id
WHERE t.version_id IS NOT NULL AND v.id IS NULL;
\q
```

### TG.03 · Actualización localizada

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § G.3 · Comandos de operación y mantenimiento · `7bd9c5f`

```bash
docker compose build inference_service
docker compose up -d --no-deps inference_service
docker compose logs --tail=50 inference_service
docker compose restart back
```

Reconstruir solo si se pretende desplegar cambios. El reinicio del backend interrumpe solicitudes activas. Para una parada planificada, `docker` `compose` `stop` conserva los contenedores y `docker` `compose` `start` los reactiva. Evitar retirar volúmenes durante el mantenimiento ordinario.

## TH · Código fuente de los diagramas TikZ

### TH.01-1 · Inventario de fuentes editables · 01-arquitectura.tikz a 08-proceso.tikz

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § H.1 · Código fuente de los diagramas TikZ · `7bd9c5f`

Los archivos siguientes son parte del manual y se encuentran en `diagramas/`. La compilación incorpora directamente cada entorno tikzpicture. Las líneas continuas de las secuencias representan llamadas y las discontinuas representan respuestas.

| **Archivo** | **Contenido** |
| --- | --- |
| `01-arquitectura.tikz` | Arquitectura de producción |
| `02-componentes.tikz` | Dependencias del frontend |
| `05-sesion.tikz` | Inicio de sesión |
| `06-documental.tikz` | Colecciones y referencias |
| `06-enlaces.tikz` | Enlaces entre almacenes |
| `06-relacional.tikz` | Relaciones de PostgreSQL |
| `07-ingesta.tikz` | Carga de un archivo |
| `08-proceso.tikz` | Preparación de variables |

### TH.01-2 · Inventario de fuentes editables · 09-estados.tikz a 18-produccion.tikz

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § H.1 · Código fuente de los diagramas TikZ · `7bd9c5f`

| **Archivo** | **Contenido** |
| --- | --- |
| `09-estados.tikz` | Estados de guardado |
| `09-eventos.tikz` | Eventos de entrenamiento |
| `13-guardar.tikz` | Versionamiento |
| `14-inferir.tikz` | Inferencia y detalle |
| `15-chat.tikz` | Asistente y Ollama |
| `18-desarrollo.tikz` | Despliegue de desarrollo |
| `18-produccion.tikz` | Despliegue de producción |

### TH.02 · Compilación del conjunto

**Público** Personal técnico autorizado  
**Fuente** Manual Técnico § H.2 · Código fuente de los diagramas TikZ · `7bd9c5f`

Abrir una terminal en `docs/manual-tecnico`. Instalar una distribución LaTeX con Babel español, Latin Modern, PGF/TikZ y los paquetes indicados en el preámbulo. Compilar dos veces para resolver índice y marcadores.

```bash
pdflatex -halt-on-error manual.tex
pdflatex -halt-on-error manual.tex
```

Para modificar una figura, editar su archivo y mantener los colores `tinta` y `verde` definidos en `manual.tex`. El archivo ZIP contiene el código completo, los capítulos y los diagramas en su estructura de compilación.
