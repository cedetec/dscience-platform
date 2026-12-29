# D-Science | Manual de usuario para consulta

Edición de diciembre de 2026. Los apartados U cubren los 23 capítulos del manual publicado. Cada apartado describe una tarea, un concepto o una incidencia. Los tutoriales explican el procedimiento con datos propios. Las opciones dependen del perfil y de la tarea seleccionada.

Los códigos U son identificadores estables para citas. **Fuente** indica la sección de la edición impresa. La [referencia técnica histórica](D-Science-Referencia-Tecnica.md) se conserva por separado.

## U01 · Introducción a D-Science

### U01.01 · ¿Qué es D-Science y para qué sirve?

**Fuente** Manual de Usuario § 1.1 · Introducción a D-Science

D-Science es una plataforma web para analizar tablas de datos. Puedes preparar ejemplos conocidos, entrenar un modelo y aplicar una versión guardada a registros nuevos. Si ya existe un modelo adecuado, puedes empezar directamente en **Inferencia**.

### U01.02 · ¿Qué tareas puedes realizar en D-Science?

**Fuente** Manual de Usuario § 1.2 · Introducción a D-Science

Usa **Predicción** para estimar una cantidad. Usa **Clasificación** para elegir entre categorías conocidas. Usa **Clustering** para descubrir grupos de registros parecidos sin asignarles categorías de antemano.

### U01.03 · Requisitos para acceder a D-Science

**Fuente** Manual de Usuario § 1.3 · Introducción a D-Science

Consigue la dirección de la plataforma y una cuenta de tu organización. Utiliza un navegador actualizado con conexión a la red de la institución si corresponde. Para guardar reportes, permite las descargas. Para generar un PDF, necesitas acceso a la impresión del navegador.

### U01.04 · Diferencias entre administrador, investigador y usuario

**Fuente** Manual de Usuario § 1.4 · Introducción a D-Science

El **usuario** aplica modelos ya guardados. El **investigador** también prepara datos y entrena modelos. El **administrador** dispone además de la gestión de cuentas. El chat admite consultas temporales sin iniciar sesión.

### U01.05 · Funciones disponibles según el perfil de acceso

**Fuente** Manual de Usuario § 1.5 · Introducción a D-Science

Con cualquier cuenta puedes entrar a **Inferencia** y consultar tu historial. Investigadores y administradores disponen de **Administración** para trabajar con archivos y modelos. Solo el administrador ve **Usuarios** y puede consultar el historial de inferencias de otras cuentas.

### U01.06 · Flujo desde la carga hasta la inferencia

**Fuente** Manual de Usuario § 1.6 · Introducción a D-Science

1. En **Administración**, carga una tabla en **Ingesta** y prepara una versión en **Preprocesamiento**.
2. Entra a la tarea elegida, entrena, revisa los resultados y guarda una versión del modelo.
3. En **Inferencia**, abre la versión, carga registros nuevos y recupera los resultados desde **Historial de uso**.

## U02 · Acceso y navegación por la plataforma

### U02.01 · Cómo abrir la página principal de D-Science

**Fuente** Manual de Usuario § 2.1 · Acceso y navegación por la plataforma

1. Escribe en el navegador la dirección facilitada por tu organización.
2. Comprueba que aparece D-Science y localiza **Iniciar sesión**. Si ya ves el panel de inferencia, comprueba el nombre de la cuenta antes de trabajar.

### U02.02 · Cómo iniciar sesión con correo y contraseña

**Fuente** Manual de Usuario § 2.2 · Acceso y navegación por la plataforma

1. Pulsa **Iniciar sesión**.
2. Completa **Correo electrónico** y **Contraseña** con los datos de tu cuenta.
3. Pulsa **Iniciar sesión** una sola vez. Espera a que termine «Verificando...» y aparezca el panel de inferencia.

### U02.03 · Cómo identificar la cuenta y el perfil activos

**Fuente** Manual de Usuario § 2.3 · Acceso y navegación por la plataforma

1. Comprueba el nombre que figura en la parte superior del menú lateral.
2. Si tienes acceso a **Administración**, consulta la insignia de Administrador o Investigador. La sección **Usuarios** corresponde al administrador.
3. Si falta la etiqueta del rol en Inferencia, solicita al administrador que compruebe el correo y rol de tu cuenta.

### U02.04 · Cómo cambiar entre Inferencia y Administración

**Fuente** Manual de Usuario § 2.4 · Acceso y navegación por la plataforma

1. En la barra superior, selecciona **Inferencia** para aplicar modelos a nuevos datos.
2. Elige **Administración** para preparar tablas, entrenar o gestionar cuentas según tus permisos. Guarda los resultados pendientes antes de cambiar de pantalla.

### U02.05 · Cómo utilizar los menús laterales

**Fuente** Manual de Usuario § 2.5 · Acceso y navegación por la plataforma

1. Elige el panel desde la barra superior.
2. En **Inferencia**, selecciona **Todos los modelos**, una tarea concreta o **Historial de uso**. En **Administración**, elige una opción como **Ingesta** o **Clustering**.
3. En un móvil, toca el nombre de la sección junto al icono de menú para desplegar las opciones. Administración puede volver a abrir la última sección seleccionada.

### U02.09 · Modo oscuro y modo claro de la interfaz de D-Science

**Fuente** Manual de Usuario § 2.6 · Acceso y navegación por la plataforma

Pulsa la luna en la barra superior para activar el modo oscuro. Pulsa el sol para volver al modo claro. El navegador recuerda tu elección en el dispositivo. El tema conserva la sesión y los datos.

### U02.10 · Menú lateral en el teléfono y navegación móvil

**Fuente** Manual de Usuario §§ 2.5–2.6 · Acceso y navegación por la plataforma

En el teléfono, toca el nombre de la sección junto al icono de menú debajo de la barra superior de D-Science. Comprueba tu cuenta, elige la pantalla y vuelve a desplegar el menú para cambiar de tarea o cerrar sesión. Las opciones de Administración dependen de tu rol.

### U02.06 · Documentación de D-Science · Leer y descargar el manual y las tesis

**Fuente** Manual de Usuario § 2.7 · Acceso y navegación por la plataforma

1. Pulsa **Documentación** en la barra superior. La biblioteca admite visitas sin iniciar sesión.
2. Selecciona la tarjeta del documento que buscas. La tesis de D-Science presenta la plataforma original. Las otras dos tesis describen los trabajos sobre asistencia conversacional.
3. Pulsa **Leer en línea**. Usa los controles del visor para cambiar de página, buscar palabras o ampliar el texto. Si el visor no carga, elige **Abrir PDF**.
4. Pulsa **Descargar** desde la biblioteca o el lector para guardar una copia. La flecha junto a **Documentación** vuelve al catálogo. El enlace **Referencia técnica en Doxygen** abre la documentación del código.

### U02.12 · Tesis de Gabriel Valdez Nole

**Fuente** Manual de Usuario § 2.7 · Biblioteca

En **Documentación**, busca la tarjeta **Tesis de Gabriel Valdez**. Pulsa **Leer en línea** para consultar la tesis en el navegador o **Descargar** para guardar su PDF.

### U02.13 · Tesis de Vicente Rojas Martínez

**Fuente** Manual de Usuario § 2.7 · Biblioteca

En **Documentación**, busca la tarjeta **Tesis de Vicente Rojas**. Pulsa **Leer en línea** para consultar la tesis en el navegador o **Descargar** para guardar su PDF.

### U02.11 · Acceso público a Documentación sin iniciar sesión

**Fuente** Manual de Usuario § 2.7 · Documentación

Puedes abrir **Documentación** sin iniciar sesión. En la barra superior, elige el documento y pulsa **Leer en línea** o **Descargar**. Las opciones de la biblioteca están disponibles también con sesión iniciada.

### U02.07 · Cómo cerrar la sesión de D-Science

**Fuente** Manual de Usuario § 2.8 · Acceso y navegación por la plataforma

1. Guarda el modelo o descarga los resultados que necesites conservar.
2. Pulsa **Cerrar sesión** en la parte inferior del menú lateral de Inferencia o Administración.
3. Comprueba que reaparece el formulario de acceso. En un equipo compartido, recoge o elimina tus archivos descargados según las normas de tu organización.

### U02.08 · Cómo volver al panel después de un acceso no autorizado

**Fuente** Manual de Usuario § 2.9 · Acceso y navegación por la plataforma

1. En la pantalla de acceso denegado, pulsa **Volver al Dashboard**.
2. Comprueba que puedes consultar el catálogo en **Inferencia**. Si tu trabajo requiere Administración, pide al administrador que revise el rol asignado a tu correo.
3. Tras un cambio de rol, cierra la sesión y vuelve a entrar para cargar los permisos actualizados.

## U03 · Consulta del panel de administración

### U03.01 · Cómo acceder a Resumen de Administración

**Fuente** Manual de Usuario § 3.1 · Consulta del panel de administración

1. Inicia sesión con una cuenta de investigador o administrador.
2. Pulsa **Administración** y selecciona **Resumen** en el menú lateral, incluso si se abrió otra sección.

### U03.02 · Cómo interpretar los indicadores de Resumen

**Fuente** Manual de Usuario § 3.2 · Consulta del panel de administración

Las tarjetas resumen cuentas, versiones de modelos, conjuntos de datos y estado general. «Activo» indica que los servicios monitorizados están en marcha. Si ves «Atención», consulta las filas de Infraestructura Docker. «Sin datos» indica que falta información para evaluar el estado.

### U03.03 · Cómo consultar las cantidades de usuarios, modelos y archivos

**Fuente** Manual de Usuario § 3.3 · Consulta del panel de administración

1. Lee **Usuarios Activos** como cantidad de cuentas registradas. No representa conexiones simultáneas.
2. Consulta **Modelos ML** para conocer el total de versiones guardadas. Un modelo con tres versiones suma tres.
3. Consulta **Data Ingestada**. Suma originales y procesados. Un original con dos preparaciones suma tres registros.

### U03.04 · Cómo revisar el estado de los servicios

**Fuente** Manual de Usuario § 3.4 · Consulta del panel de administración

1. En **Administración → Resumen**, busca la tabla de contenedores.
2. Pulsa **Actualizar estado de contenedores**. La tabla también se actualiza aproximadamente cada diez segundos.
3. Identifica el nombre del servicio y su estado. Si aparece detenido o la lista sigue vacía, anota la hora y la tarea que está fallando para informar al responsable.

### U03.05 · Cómo interpretar el consumo de recursos

**Fuente** Manual de Usuario § 3.5 · Consulta del panel de administración

RAM indica la memoria usada por cada contenedor. En **Resumen**, CPU indica el uso del procesador en el momento de la consulta. Compara varias lecturas durante la misma operación. Si el consumo se mantiene alto y el sistema deja de responder, evita enviar la misma solicitud repetidamente.

### U03.06 · Cómo consultar los usuarios que muestra Resumen

**Fuente** Manual de Usuario § 3.6 · Consulta del panel de administración

En **Últimos Usuarios** aparecen hasta cinco cuentas con su nombre, correo y rol. La lista no garantiza orden por fecha de alta. Para comprobar una cuenta concreta, el administrador puede abrir **Usuarios** y buscarla por correo.

## U04 · Administración de usuarios y permisos

### U04.01 · Cómo abrir la gestión de usuarios

**Fuente** Manual de Usuario § 4.1 · Administración de usuarios y permisos

1. Inicia sesión con perfil de administrador.
2. En **Administración**, pulsa **Usuarios**. Localiza el listado **Usuarios Registrados** y el formulario **Nuevo Usuario**.

### U04.02 · Cómo buscar una cuenta registrada

**Fuente** Manual de Usuario § 4.2 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, escribe parte del nombre o correo en **Buscar usuario...**.
2. Verifica el correo completo de la fila antes de editar. Borra la búsqueda para recuperar el listado.

### U04.03 · Cómo crear una cuenta de usuario

**Fuente** Manual de Usuario § 4.3 · Administración de usuarios y permisos

1. En **Usuarios**, confirma que el formulario diga **Nuevo Usuario**. Si estás editando otra cuenta, pulsa **Cancelar edición**.
2. Rellena **Nombre Completo**, **Correo Electrónico** y **Contraseña**. Usa una clave única y comparte el acceso por el canal autorizado de tu organización.
3. Selecciona **Rol de Acceso**, pulsa **Guardar Usuario** y busca el correo en el listado para verificar el alta.

### U04.04 · Cómo asignar el rol adecuado al crear una cuenta

**Fuente** Manual de Usuario § 4.4 · Administración de usuarios y permisos

1. En **Nuevo Usuario**, abre **Rol de Acceso**.
2. Selecciona **Usuario** para utilizar modelos, **Investigador** para crear modelos o **Admin** para gestionar también cuentas.
3. Pulsa **Guardar Usuario** y revisa la columna de rol del registro.

### U04.05 · Cómo modificar el nombre o correo de una cuenta

**Fuente** Manual de Usuario § 4.5 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, busca la cuenta por correo y pulsa el lápiz **Editar usuario**.
2. Modifica los campos necesarios. Deja **Contraseña** en blanco si deseas conservarla.
3. Pulsa **Actualizar Usuario**. Si cambiaste el correo, busca la cuenta con la nueva dirección e informa a la persona de cuál debe usar al iniciar sesión.

### U04.06 · Cómo cambiar la contraseña de un usuario

**Fuente** Manual de Usuario § 4.6 · Administración de usuarios y permisos

1. En **Usuarios**, localiza la cuenta y pulsa **Editar usuario**.
2. Escribe la nueva clave en **Contraseña** y pulsa **Actualizar Usuario**.
3. Comunica el cambio de forma privada y solicita que la persona compruebe el acceso tras cerrar sesión.

### U04.07 · Cómo cambiar el rol de una cuenta existente

**Fuente** Manual de Usuario § 4.7 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, pulsa **Editar usuario** en la fila adecuada.
2. Cambia **Rol de Acceso** y pulsa **Actualizar Usuario**.
3. Verifica el rol en la tabla. Pide a la persona que cierre sesión y vuelva a entrar.

### U04.08 · Cómo eliminar una cuenta y revisar sus consecuencias

**Fuente** Manual de Usuario § 4.8 · Administración de usuarios y permisos

1. En **Usuarios**, identifica la cuenta por su correo. Antes de continuar, revisa los documentos e inferencias que deben conservarse. La eliminación puede borrar registros asociados.
2. Pulsa **Eliminar usuario**. Lee el aviso y cancela si tienes dudas sobre la identidad o los datos afectados.
3. Confirma solo si corresponde. Comprueba el mensaje de eliminación y vuelve a buscar el correo.

### U04.09 · Cómo resolver errores de alta y edición

**Fuente** Manual de Usuario § 4.9 · Administración de usuarios y permisos

Si el registro falla, comprueba formato del correo, rol y campos obligatorios. Busca el correo para descartar un duplicado. Si la cuenta ya existe, usa **Editar usuario**. Si el error persiste, registra el mensaje y la hora sin incluir la contraseña.

## U05 · Preparación de archivos para D-Science

### U05.01 · Qué formatos admite cada funcionalidad

**Fuente** Manual de Usuario § 5.1 · Preparación de archivos para D-Science

Para cargar tablas en **Ingesta** y ejecutar inferencias, usa CSV o Excel de tipo XLSX. La zona de carga también permite seleccionar textos, imágenes y PDF para algunas vistas previas. Esos formatos no generan tablas de entrenamiento. Convierte libros XLS antiguos a XLSX.

### U05.02 · Cómo preparar un archivo CSV

**Fuente** Manual de Usuario § 5.2 · Preparación de archivos para D-Science

1. Escribe nombres de columna distintos en la primera fila y un registro por fila a continuación.
2. Exporta como CSV en UTF-8. Usa coma entre campos y punto decimal para los números. Encierra entre comillas los textos que contengan comas.
3. Abre el archivo y comprueba que los encabezados están separados. Para inferir, evita el punto y coma aun si fue reconocido al cargar el original.

### U05.03 · Cómo preparar un archivo Excel

**Fuente** Manual de Usuario § 5.3 · Preparación de archivos para D-Science

1. Pon la tabla en la primera hoja, empezando en la celda A1. Elimina títulos adicionales, celdas combinadas y filas de totales.
2. Comprueba que las fechas, números y categorías tengan un formato uniforme. Sustituye fórmulas por sus valores en una copia de trabajo.
3. Guarda como **Libro de Excel (.xlsx)**. Si la vista previa de Ingesta no está disponible, revisa la primera hoja directamente en Excel.

### U05.04 · Cómo organizar encabezados, columnas y registros

**Fuente** Manual de Usuario § 5.4 · Preparación de archivos para D-Science

Asigna un solo significado a cada columna. Evita espacios al final del encabezado, nombres repetidos y unidades mezcladas. Guarda una copia de la cabecera que utilizarás para nuevos datos.

### U05.05 · Cómo identificar variables numéricas y categóricas

**Fuente** Manual de Usuario § 5.5 · Preparación de archivos para D-Science

Una variable numérica representa una cantidad, que puede tener unidades. Una categoría identifica un grupo. Un código postal puede contener solo cifras y seguir siendo una categoría. Excluye identificadores únicos que solo distinguen filas.

### U05.06 · Cómo identificar la variable objetivo

**Fuente** Manual de Usuario § 5.6 · Preparación de archivos para D-Science

Formula la pregunta que debe responder el modelo. En predicción el objetivo es la cantidad histórica conocida. En clasificación es la categoría conocida. En agrupamiento no se indica objetivo.

### U05.07 · Cómo revisar valores vacíos e inconsistencias

**Fuente** Manual de Usuario § 5.7 · Preparación de archivos para D-Science

1. Filtra cada columna para localizar vacíos, espacios sobrantes y valores imposibles.
2. Unifica categorías equivalentes y revisa las diferencias de mayúsculas. Verifica unidades y elimina duplicados accidentales.
3. Documenta el tratamiento de los vacíos antes de subir el archivo. Un valor ausente que se convierte en cero puede cambiar la interpretación del resultado.

### U05.08 · Límites de tamaño por pantalla

**Fuente** Manual de Usuario § 5.8 · Preparación de archivos para D-Science

**Ingesta** valida hasta 1 000 MB por archivo. **Predicción Numérica** acepta hasta 20 MB y **Clustering** aplica un límite de 25 MB para inferencia. **Clasificación** no muestra un máximo equivalente. El servidor puede imponer límites menores. Si una carga falla, prueba una muestra pequeña con los mismos encabezados.

### U05.09 · Estructura de las tablas de entrenamiento e inferencia

**Fuente** Manual de Usuario § 5.9 · Preparación de archivos para D-Science

Separa los datos históricos de los registros nuevos. Para predicción utiliza un objetivo numérico y para clasificación una categoría conocida. Para clustering usa variables de entrada sin objetivo. La tabla de inferencia debe conservar los encabezados y unidades de las entradas de la versión elegida. Omite el objetivo y las columnas descartadas.

## U06 · Carga de datos desde Ingesta

### U06.00 · Cargar un dataset o subir datos desde Ingesta

**Siguiente** U07.00
**Público** Investigadores y administradores
**Consultas** Cómo cargo datos | Cómo cargar datos | Cómo subo datos | Cómo subir datos | Cómo puedo cargar datos | Cómo puedo subir datos | Cómo subo un archivo | Cómo cargo un archivo | Quiero cargar datos | Cómo importo datos | Cómo cargo un dataset | Cómo cargar un dataset | Cómo subo un dataset
**Fuente** Manual de Usuario §§ 6.1–6.7 · Carga de datos

Si quieres entrenar, entra en **Administración → Ingesta** con una cuenta de investigador o administrador. Arrastra tu CSV o XLSX, revisa la vista previa y pulsa **Iniciar Ingesta**. ¿Ya te aparece la confirmación?

### U06.01 · Cómo acceder a Ingesta

**Fuente** Manual de Usuario § 6.1 · Carga de datos desde Ingesta

1. Entra con perfil de investigador o administrador.
2. Selecciona **Administración → Ingesta**. La pantalla **Ingesta de Datos** muestra la cola y una zona de vista previa.

### U06.02 · Cómo seleccionar archivos desde el computador

**Fuente** Manual de Usuario § 6.2 · Carga de datos desde Ingesta

1. En **Ingesta**, pulsa la zona **Arrastra tus archivos aquí**.
2. Elige un CSV o XLSX y confirma en el selector del sistema. Verifica que el nombre aparece en la cola.

### U06.03 · Cómo cargar archivos arrastrándolos

**Fuente** Manual de Usuario § 6.3 · Carga de datos desde Ingesta

1. Abre **Ingesta** y la carpeta del equipo donde está la tabla.
2. Arrastra el archivo sobre la zona de carga y suéltalo. Comprueba que aparece en la lista antes de iniciar la ingesta.

### U06.04 · Cómo preparar una carga de varios archivos

**Fuente** Manual de Usuario § 6.4 · Carga de datos desde Ingesta

1. En **Ingesta**, elige varios archivos en el selector o arrástralos juntos.
2. Revisa los nombres y tamaños de la cola. Dos archivos con el mismo nombre y tamaño aparecen una sola vez. Para aislar un problema de formato, envía primero un archivo pequeño por separado.

### U06.05 · Cómo revisar la vista previa de un archivo

**Fuente** Manual de Usuario § 6.5 · Carga de datos desde Ingesta

1. Pulsa el nombre de un CSV de la cola de **Ingesta**.
2. Comprueba los encabezados y algunas filas. Si todo el contenido aparece bajo una sola columna, revisa el separador. Si el formato carece de vista previa, abre la tabla en el equipo.

### U06.06 · Cómo quitar un archivo de la cola

**Fuente** Manual de Usuario § 6.6 · Carga de datos desde Ingesta

1. En **Ingesta**, localiza la fila del archivo antes de enviar.
2. Pulsa la cruz de esa fila. Verifica que los demás archivos sigan en la cola. Quitar una selección local no elimina datos ya almacenados.

### U06.07 · Cómo iniciar la ingesta de datos

**Siguiente** U07.00
**Fuente** Manual de Usuario § 6.7 · Carga de datos desde Ingesta

1. En **Administración → Ingesta**, verifica que solo estén en cola los archivos que quieres subir.
2. Pulsa **Iniciar Ingesta** una vez. Mantén abierta la pantalla mientras indique «Ingestando...».
3. Espera el aviso **Operación Exitosa** o **Error**. La permanencia de un archivo en la cola no indica que debas enviarlo de nuevo.

### U06.08 · Cómo comprobar que la carga terminó correctamente

**Siguiente** U07.00
**Fuente** Manual de Usuario § 6.8 · Carga de datos desde Ingesta

1. Después de **Operación Exitosa**, abre **Administración → Archivos**.
2. Elige **Raw Data**, pulsa **Refrescar** y busca cada nombre enviado.
3. Abre **Preprocesamiento** y confirma que el archivo aparece en **Documento Origen** y que sus columnas son correctas.

### U06.09 · Cómo resolver errores de formato o lectura

**Fuente** Manual de Usuario § 6.9 · Carga de datos desde Ingesta

1. En **Ingesta**, anota el archivo y el mensaje. Revisa **Archivos → Raw Data** para saber si algún archivo del lote ya se guardó.
2. Abre el archivo que falta. Conserva una tabla con encabezados y guárdala con extensión minúscula .csv o .xlsx. Cambiar solo la extensión de una imagen o PDF no convierte su contenido.
3. Quita los archivos ya cargados de la cola y vuelve a enviar únicamente la tabla corregida.

## U07 · Preprocesamiento de conjuntos de datos

### U07.00 · Después de cargar datos para entrenar · Preparar la tabla

**Siguiente** U09.09
**Fuente** Manual de Usuario §§ 7 y 20.1 · Preprocesamiento

Si ya terminó la carga y quieres entrenar, abre **Administración → Preprocesamiento**. Elige el archivo y la tarea, marca las variables y selecciona el objetivo para predicción o clasificación. En agrupamiento déjalo sin objetivo. Dale un nombre y pulsa **Ejecutar Procesamiento**.

### U07.01 · ¿Para qué sirve el Preprocesamiento?

**Fuente** Manual de Usuario § 7.1 · Preprocesamiento de conjuntos de datos

En **Administración → Preprocesamiento** eliges las columnas que usará el modelo y preparas una tabla para una tarea concreta. El resultado se guarda con un nombre propio. Puedes conservar el documento original y generar varias preparaciones para compararlas.

### U07.02 · Cómo seleccionar el documento de origen

**Fuente** Manual de Usuario § 7.2 · Preprocesamiento de conjuntos de datos

1. Abre **Preprocesamiento** y despliega **Documento Origen**.
2. Selecciona el archivo por su nombre y espera a que termine «Analizando estructura...».
3. Comprueba que reconoces las columnas de la tabla. Cambiar de documento restablece la selección, el objetivo y el nombre de versión.

### U07.03 · Cómo elegir agrupamiento, clasificación o predicción

**Fuente** Manual de Usuario § 7.3 · Preprocesamiento de conjuntos de datos

1. En **Modelo a Entrenar**, elige **Agrupamiento** para encontrar grupos, **Clasificación** para reconocer categorías o **Predicción** para estimar cantidades.
2. Comprueba si aparece la columna **Objetivo**. Se utiliza en las dos tareas supervisadas.

### U07.04 · Cómo seleccionar las variables de entrada

**Fuente** Manual de Usuario § 7.4 · Preprocesamiento de conjuntos de datos

1. En la tabla de **Preprocesamiento**, revisa la columna **Usar**. Todas las variables aparecen seleccionadas inicialmente.
2. Mantén las que conocerás cuando quieras aplicar el modelo. La pantalla exige al menos dos columnas seleccionadas en total, incluido el objetivo si lo hay.

### U07.05 · Cómo excluir columnas innecesarias

**Fuente** Manual de Usuario § 7.5 · Preprocesamiento de conjuntos de datos

1. En **Preprocesamiento**, desmarca **Usar** para identificadores únicos, datos privados sin utilidad y campos que revelen la respuesta.
2. Confirma que conservas las variables necesarias. Excluye variables calculadas a partir del resultado que intentas predecir.

### U07.06 · Cómo definir la columna objetivo de clasificación o predicción

**Fuente** Manual de Usuario § 7.6 · Preprocesamiento de conjuntos de datos

1. En **Preprocesamiento**, elige **Clasificación** o **Predicción**.
2. Pulsa el círculo de **Objetivo** en la fila de la respuesta conocida. Verifica que se muestra **TARGET** y que la fila permanece marcada en **Usar**.
3. Si te equivocas, selecciona la fila correcta. En **Agrupamiento** trabaja sin objetivo.

### U07.07 · Cómo nombrar una versión procesada

**Fuente** Manual de Usuario § 7.7 · Preprocesamiento de conjuntos de datos

En **Nombre de Versión**, escribe un nombre que identifique tema, tarea y variante. Utiliza otro nombre al cambiar variables. Esta versión identifica los datos preparados, independientemente de la versión del modelo entrenado.

### U07.08 · Cómo ejecutar el preprocesamiento

**Siguiente** U09.09
**Fuente** Manual de Usuario § 7.8 · Preprocesamiento de conjuntos de datos

1. En **Preprocesamiento**, comprueba documento, tarea, nombre, variables y objetivo.
2. Pulsa **Ejecutar Procesamiento**. Espera a que desaparezca «Procesando...» antes de enviar otra solicitud.

### U07.09 · Cómo verificar el resultado del preprocesamiento

**Siguiente** U09.09
**Fuente** Manual de Usuario § 7.9 · Preprocesamiento de conjuntos de datos

1. Busca **Proceso Terminado** y anota el identificador, las filas y las columnas.
2. En **Archivos → Procesados**, pulsa **Refrescar** y busca la versión. La cantidad de columnas de entrada excluye el objetivo separado.

### U07.10 · Cómo crear varias preparaciones del mismo archivo

**Fuente** Manual de Usuario § 7.10 · Preprocesamiento de conjuntos de datos

1. En **Preprocesamiento**, vuelve a elegir el original y revisa la tarea.
2. Modifica la selección, asigna un nombre distinto y pulsa **Ejecutar Procesamiento**. Busca ambos nombres en **Procesados**.

### U07.11 · Qué transformaciones realiza D-Science

**Fuente** Manual de Usuario § 7.11 · Preprocesamiento de conjuntos de datos

La preparación sustituye categorías por códigos, separa el objetivo y puede rellenar vacíos numéricos con cero. Un texto vacío puede convertirse en una categoría. Conserva el original para interpretar los códigos y verifica los valores ausentes antes de entrenar.

## U08 · Gestión de archivos originales y procesados

### U08.01 · Cómo abrir Archivos

**Fuente** Manual de Usuario § 8.1 · Gestión de archivos originales y procesados

1. Entra a **Administración** con perfil de investigador o administrador.
2. Pulsa **Archivos** y espera a que termine la sincronización.

### U08.02 · Cómo distinguir originales y procesados

**Fuente** Manual de Usuario § 8.2 · Gestión de archivos originales y procesados

**Raw Data** contiene los documentos ingresados. **Procesados** contiene las versiones preparadas para entrenamiento. Un original permanece en Raw Data aunque ya tenga versiones procesadas. Busca el nombre de archivo en la primera lista y el nombre de versión en la segunda.

### U08.03 · Cómo buscar y actualizar los archivos

**Fuente** Manual de Usuario § 8.3 · Gestión de archivos originales y procesados

1. Selecciona **Raw Data** o **Procesados** en **Archivos**.
2. Pulsa **Refrescar** y escribe una parte del nombre en **Buscar...**. Borra el texto si necesitas ver la lista completa.

### U08.04 · Cómo consultar los detalles de un conjunto de datos

**Fuente** Manual de Usuario § 8.4 · Gestión de archivos originales y procesados

1. En **Administración → Archivos**, busca la fila por su nombre. Las acciones están en la misma fila.
2. Revisa el nombre, tamaño y tipo de tarea cuando figure. La acción disponible cambia entre **Ir a Preprocesamiento** para originales e **Ir a Entrenamiento** para procesados.

### U08.05 · Cómo descargar los datos de un original

**Fuente** Manual de Usuario § 8.5 · Gestión de archivos originales y procesados

1. En **Raw Data**, localiza el archivo y pulsa el botón **CSV** con la flecha de descarga de esa fila.
2. Abre el CSV en tu equipo. Comprueba la cabecera y las filas. La descarga reconstruye la tabla, por lo que el formato, las fórmulas y las demás hojas de un Excel deben conservarse en el archivo de origen.

### U08.06 · Cómo descargar un conjunto procesado

**Fuente** Manual de Usuario § 8.6 · Gestión de archivos originales y procesados

1. En **Archivos → Procesados**, selecciona la versión por nombre y tarea.
2. Pulsa el botón **CSV** con la flecha de descarga de esa fila. Abre el CSV y comprueba que corresponde a las variables preparadas. Las categorías pueden aparecer como códigos.

### U08.10 · Formato de los conjuntos procesados, Parquet y descarga CSV

**Fuente** Manual de Usuario § 8.6 · Actualización de Archivos y preprocesamiento

Parquet es un formato de datos organizado por columnas. D-Science lo usa temporalmente para estimar el tamaño de los datos procesados. El tamaño del CSV descargado puede ser distinto. En **Administración → Archivos → Procesados**, pulsa **CSV** en la fila que necesitas. Puedes abrir el archivo en Excel sin instalar un lector de Parquet.

### U08.07 · Cómo abrir el entrenamiento desde un archivo

**Fuente** Manual de Usuario § 8.7 · Gestión de archivos originales y procesados

1. En **Archivos → Procesados**, elige la fila y pulsa **Ir a Entrenamiento**.
2. Comprueba que se abre la tarea correcta. En **Dataset**, selecciona expresamente la versión deseada si aparece otra resaltada.
3. Si elegiste un original, usa **Ir a Preprocesamiento** y selecciona el archivo en **Documento Origen**.

### U08.08 · Cómo eliminar un archivo original o procesado

**Fuente** Manual de Usuario § 8.8 · Gestión de archivos originales y procesados

1. En **Archivos**, comprueba si estás en **Raw Data** o **Procesados**. Busca el nombre exacto y verifica que tienes autorización para eliminarlo.
2. Pulsa **Eliminar** en la fila y revisa el aviso. Cancela si la selección no coincide.
3. Confirma la eliminación y pulsa **Refrescar**. Si sigue visible o aparece un error, informa al administrador antes de repetir.

### U08.09 · Qué revisar antes de eliminar un conjunto de datos

**Fuente** Manual de Usuario § 8.9 · Gestión de archivos originales y procesados

Eliminar un original puede retirar del catálogo sus versiones procesadas. Consulta **Historial de modelos** para identificar trabajos relacionados y conserva una copia autorizada del original. Si solo quieres descartar una preparación, selecciona esa versión en **Procesados**. La pantalla no ofrece una papelera para restaurar lo eliminado.

## U09 · Selección del tipo de modelo y entrenamiento

### U09.00 · ¿Cómo entreno un modelo?

**Siguiente** U13.11
**Público** Investigadores y administradores
**Consultas** Cómo entrenar un modelo | Cómo puedo entrenar un modelo | Quiero entrenar un modelo | Cómo entreno modelos | Cómo entrenar modelos | Cómo se entrena un modelo | Cómo entreno mi modelo
**Fuente** Manual de Usuario §§ 7 y 9–13 · Entrenamiento de modelos

1. Como investigador o administrador, desde **Administración** carga tu tabla en **Ingesta** y prepárala en **Preprocesamiento**.
2. Elige **Predicción** para estimar cantidades, **Clasificación** para asignar categorías o **Clustering** para encontrar grupos.
3. Selecciona el conjunto procesado, configura el algoritmo y pulsa **Iniciar Entrenamiento**. Revisa las métricas y explica qué incluye o cambia la versión y por qué al guardarla.

### U09.09 · Entrenar después del preprocesamiento

**Siguiente** U13.11
**Fuente** Manual de Usuario §§ 9–12 · Entrenamiento

Con los datos preparados, abre **Predicción**, **Clasificación** o **Clustering** en **Administración**, según la tarea elegida. Selecciona el conjunto procesado, revisa la configuración del algoritmo y pulsa **Iniciar Entrenamiento**. Espera los resultados del monitor.

### U09.01 · Cuándo elegir predicción numérica

**Fuente** Manual de Usuario § 9.1 · Selección del tipo de modelo y entrenamiento

Selecciona **Predicción** cuando la respuesta sea una cantidad medible. Necesitas una tabla histórica con la respuesta conocida. El valor estimado puede incluir decimales aunque los ejemplos sean enteros.

### U09.02 · Cuándo elegir clasificación

**Fuente** Manual de Usuario § 9.2 · Selección del tipo de modelo y entrenamiento

Elige **Clasificación** para asignar una categoría conocida a cada registro. Las etiquetas pueden estar codificadas como números.

### U09.03 · Cuándo elegir clustering

**Fuente** Manual de Usuario § 9.3 · Selección del tipo de modelo y entrenamiento

Usa **Agrupamiento** al preparar la tabla y **Clustering** al entrenar para descubrir grupos sin etiquetas previas. No incluyas una columna con el número de grupo que esperas encontrar.

### U09.04 · Cómo seleccionar un conjunto compatible

**Fuente** Manual de Usuario § 9.4 · Selección del tipo de modelo y entrenamiento

1. En **Administración**, abre la tarea deseada y revisa **Dataset**.
2. Elige el nombre de la preparación, no el del original. Comprueba la columna objetivo en clasificación o predicción. Para clustering utiliza al menos dos variables de entrada.
3. Si el nombre no aparece, comprueba en **Archivos → Procesados** con qué tarea se preparó.

### U09.05 · Qué son los parámetros de entrenamiento

**Fuente** Manual de Usuario § 9.5 · Selección del tipo de modelo y entrenamiento

Los parámetros permiten ajustar cómo aprende cada algoritmo. Por ejemplo, puedes indicar cuántos árboles usar o cuántos grupos buscar. Empieza con los valores propuestos, anótalos y cambia solo uno por comparación. Mantén las mismas variables si quieres comparar algoritmos.

### U09.06 · Cómo configurar la proporción de entrenamiento y prueba

**Fuente** Manual de Usuario § 9.6 · Selección del tipo de modelo y entrenamiento

1. En **Administración → Predicción** o **Clasificación**, busca **Split Train/Test**.
2. Ajusta el porcentaje de entrenamiento. La fracción restante se reserva para evaluar el modelo.
3. En clasificación, verifica que cada categoría tenga ejemplos suficientes para ambas partes. El agrupamiento no requiere esta división.

### U09.07 · Cómo interpretar el Monitor de Entrenamiento

**Siguiente** U13.11
**Fuente** Manual de Usuario § 9.7 · Selección del tipo de modelo y entrenamiento

1. En la pantalla de la tarea, pulsa **Iniciar Entrenamiento**.
2. Observa el estado, el indicador de progreso y los mensajes. Los pasos del gráfico son una representación visual. No los uses como mediciones independientes de precisión.
3. Espera a que aparezcan las métricas finales. Si deseas conservar el resultado, guárdalo antes de salir o iniciar otra ejecución.

### U09.08 · Cómo reconocer un entrenamiento exitoso o fallido

**Siguiente** U13.11
**Fuente** Manual de Usuario § 9.8 · Selección del tipo de modelo y entrenamiento

1. Busca las métricas finales y la opción de guardado. En clustering puede aparecer **Guardar Config**.
2. Si aparece un error, anota el mensaje y revisa datos y parámetros. No interpretes una barra de progreso detenida como resultado válido.
3. Para comprobar que la versión quedó registrada, abre **Historial de modelos** después de confirmar el guardado. Un entrenamiento que solo viste en el monitor puede no estar en el historial.

## U10 · Entrenamiento de modelos de predicción numérica

### U10.01 · Cómo acceder a Predicción para entrenar

**Fuente** Manual de Usuario § 10.1 · Entrenamiento de modelos de predicción numérica

1. Con perfil de investigador o administrador, abre **Administración → Predicción**.
2. Confirma que ves los paneles **Dataset**, **Configuración** y **Monitor de Entrenamiento**. Si ves **Archivo de Entrada**, estás aplicando un modelo en Inferencia.

### U10.02 · Cómo elegir los datos y la columna objetivo

**Fuente** Manual de Usuario § 10.2 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona una versión procesada para predicción numérica.
2. Revisa **Columna Objetivo (Y)**. Si la lista solo muestra una columna, es la respuesta que se separó al preparar el archivo. Para cambiarla, crea otra preparación.

### U10.03 · Cómo entrenar una regresión lineal

**Fuente** Manual de Usuario § 10.3 · Entrenamiento de modelos de predicción numérica

1. En **Administración → Predicción**, selecciona los datos y confirma Y.
2. En **Algoritmo**, elige **Regresión Lineal**. Ajusta **Split Train/Test** y pulsa **Iniciar Entrenamiento**.
3. Registra el MAE final como referencia para comparar otros modelos sobre los mismos datos.

### U10.04 · Cómo entrenar una regresión Ridge

**Fuente** Manual de Usuario § 10.4 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona la versión procesada y el objetivo numérico.
2. Elige **Ridge Regression**. En **Fuerza Regularización (Alpha)** elige la intensidad de regularización y evalúala con tus datos.
3. Selecciona la proporción de entrenamiento e inicia el ajuste. Compara el MAE con otra configuración del mismo conjunto.

### U10.05 · Cómo entrenar Random Forest Regressor

**Fuente** Manual de Usuario § 10.5 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona los datos y confirma la columna Y.
2. Elige **Random Forest Regressor** y establece **N° Árboles (Estimators)**.
3. Pulsa **Iniciar Entrenamiento** y espera las métricas. Aumentar los árboles puede alargar el proceso.

### U10.06 · Cómo ajustar Alpha y la cantidad de árboles

**Fuente** Manual de Usuario § 10.6 · Entrenamiento de modelos de predicción numérica

En **Predicción**, selecciona Ridge para ajustar **Alpha** o Random Forest para ajustar **N° Árboles**. Alpha aumenta la penalización de coeficientes grandes. La cantidad de árboles indica cuántos estimadores combina el bosque. Usa números positivos y compara el error final, manteniendo los mismos datos y reparto.

### U10.07 · Cómo iniciar y supervisar una predicción en entrenamiento

**Fuente** Manual de Usuario § 10.7 · Entrenamiento de modelos de predicción numérica

1. En **Administración → Predicción**, revisa el conjunto, objetivo, algoritmo y reparto.
2. Pulsa **Iniciar Entrenamiento**. Espera el mensaje de finalización y los resultados.
3. Guarda la versión antes de pulsar **Nuevo Entrenamiento**, que vuelve a ejecutar el ajuste. Para modificar campos bloqueados, sal de Predicción y vuelve a entrar después de guardar.

### U10.08 · Cómo interpretar MAE, MSE y R²

**Fuente** Manual de Usuario § 10.8 · Entrenamiento de modelos de predicción numérica

El **MAE** expresa el error absoluto medio en las unidades de la respuesta. El **MSE** da más peso a errores grandes. Para una misma prueba suelen preferirse errores menores. **R²** próximo a 1 indica mejor ajuste. Un valor negativo puede indicar un resultado peor que usar el promedio.

### U10.09 · Cómo leer el gráfico Real vs Predicción

**Fuente** Manual de Usuario § 10.9 · Entrenamiento de modelos de predicción numérica

En los resultados de **Predicción**, compara el valor observado con el estimado para cada punto. Una predicción superior al valor real indica sobreestimación. Busca diferencias sistemáticas en valores altos o bajos. El gráfico muestra como máximo 200 pares de prueba.

### U10.10 · Cómo guardar un modelo de predicción

**Fuente** Manual de Usuario § 10.10 · Entrenamiento de modelos de predicción numérica

1. En el resultado final de **Predicción**, pulsa **Guardar Modelo**.
2. Elige **Nuevo** y escribe un nombre distinto, o **Existente** para añadir una versión a un modelo compatible.
3. Describe qué incluye el modelo y por qué se creó. Para una versión adicional explica el cambio y su motivo. Ambos campos son obligatorios.
4. Pulsa **Confirmar**. Comprueba el nombre y la versión en **Inferencia → Predicción Numérica**.

## U11 · Entrenamiento de modelos de clasificación

### U11.01 · Cómo acceder a Clasificación para entrenar

**Fuente** Manual de Usuario § 11.1 · Entrenamiento de modelos de clasificación

1. Entra como investigador o administrador y abre **Administración → Clasificación**.
2. Comprueba que aparece **Monitor de Entrenamiento**. La opción Clasificación del panel Inferencia utiliza clasificadores ya guardados.

### U11.02 · Cómo seleccionar datos y categoría objetivo

**Fuente** Manual de Usuario § 11.2 · Entrenamiento de modelos de clasificación

1. En **Administración → Clasificación**, elige un conjunto preparado para clasificación.
2. Comprueba **Columna Objetivo (Target)** y confirma que contiene las clases conocidas. Si la categoría es incorrecta, crea otra versión en **Preprocesamiento**.
3. Revisa que las clases tengan suficientes ejemplos. Una categoría con un único registro puede impedir guardar la versión.

### U11.03 · Cómo entrenar una regresión logística

**Fuente** Manual de Usuario § 11.3 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, elige los datos y selecciona **Regresión Logística**.
2. Configura el máximo de iteraciones y el parámetro C según tus datos. Define **Split Train/Test** y pulsa **Iniciar Entrenamiento**.
3. Revisa la exactitud y el F1 final, especialmente si las clases tienen tamaños diferentes.

### U11.04 · Cómo entrenar un clasificador Random Forest

**Fuente** Manual de Usuario § 11.4 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, elige la preparación y **Random Forest (Ensamble)**.
2. Indica los árboles. Deja la profundidad vacía para trabajar sin límite o escribe un entero positivo para acotarla.
3. Pulsa **Iniciar Entrenamiento**. Consulta **Importancia Variables** si está disponible para ver qué entradas tuvieron más peso.

### U11.05 · Cómo entrenar una máquina de vectores de soporte

**Fuente** Manual de Usuario § 11.5 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, selecciona los datos y el algoritmo **Support Vector Machine**.
2. Configura **Regularización (C)** con un valor positivo. Prueba primero **Lineal** en **Kernel**. También puedes comparar **RBF (Radial)** y **Polinómico**.
3. Elige el reparto, inicia el entrenamiento y anota el resultado de cada variante.

### U11.06 · Cómo entrenar K-Nearest Neighbors

**Fuente** Manual de Usuario § 11.6 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, selecciona el conjunto y **K-Nearest Neighbors**.
2. En **N° Vecinos (K)** introduce un entero positivo. No superes la cantidad de filas de entrenamiento.
3. Pulsa **Iniciar Entrenamiento**. Compara el resultado con otros valores de K conservando el mismo reparto.

### U11.07 · Cómo ajustar los parámetros de cada clasificador

**Fuente** Manual de Usuario § 11.7 · Entrenamiento de modelos de clasificación

En **Configuración**, elige el algoritmo para revelar sus campos. C controla cuánto se penalizan los errores en regresión logística y SVM. K determina cuántos vecinos votan. En Random Forest, la profundidad limita el crecimiento de los árboles. Anota los valores antes de comparar resultados.

### U11.08 · Cómo iniciar y supervisar una clasificación

**Fuente** Manual de Usuario § 11.8 · Entrenamiento de modelos de clasificación

1. En **Administración → Clasificación**, confirma datos, categoría y **Split Train/Test**.
2. Pulsa **Iniciar Entrenamiento** y sigue **Accuracy Actual** hasta que aparezcan **Resultados Globales**.
3. Si aparece un error de clases o vecinos, revisa el reparto y el número de ejemplos de cada clase antes de repetir.

### U11.09 · Cómo interpretar las métricas de clasificación

**Fuente** Manual de Usuario § 11.9 · Entrenamiento de modelos de clasificación

La **exactitud** o **Accuracy** mide el porcentaje de registros acertados. La **precisión** de una clase indica cuántos de los registros asignados a ella eran correctos. **Recall** indica cuántos casos reales de esa clase fueron detectados. **F1** combina precisión y Recall.

En **Clasificación**, compara el resultado final con otros entrenamientos sobre los mismos ejemplos. El monitor pondera las clases por su frecuencia. El historial puede dar el mismo peso a cada clase y utilizar un reparto diferente al guardar.

### U11.10 · Cómo consultar e interpretar la matriz de confusión

**Fuente** Manual de Usuario § 11.10 · Entrenamiento de modelos de clasificación

1. En **Administración → Historial de modelos**, busca un clasificador guardado y pulsa **Ver**.
2. En **Métricas y resultados**, revisa los porcentajes y busca la **Matriz de confusión**. El encabezado indica cuántos casos se clasificaron correctamente.
3. Cada fila representa la clase real y cada columna la predicha. La diagonal muestra los aciertos. Las celdas en ámbar indican errores. Si falta la matriz, comprueba los datos técnicos del guardado. Cada celda fuera de la diagonal muestra cuántos registros de la clase real se asignaron a otra clase.

### U11.11 · Cómo guardar un modelo de clasificación

**Fuente** Manual de Usuario § 11.11 · Entrenamiento de modelos de clasificación

1. Al terminar **Clasificación**, pulsa **Guardar Modelo**.
2. Selecciona **Nuevo** y asigna un nombre único, o elige un clasificador **Existente** para agregar una versión.
3. Describe qué incluye el modelo y por qué se creó. Para una versión adicional explica el cambio y su motivo. Ambos campos son obligatorios.
4. Pulsa **Confirmar** y localiza la versión en **Inferencia → Clasificación**. Conserva la correspondencia entre códigos y categorías.

## U12 · Entrenamiento de modelos de clustering

### U12.01 · Cómo abrir Clustering para entrenar

**Fuente** Manual de Usuario § 12.1 · Entrenamiento de modelos de clustering

1. Entra como investigador o administrador y pulsa **Administración → Clustering**.
2. Comprueba que la pantalla contiene **Dataset**, **Configuración** y el monitor de entrenamiento.

### U12.02 · Cómo seleccionar los datos para agrupamiento

**Fuente** Manual de Usuario § 12.2 · Entrenamiento de modelos de clustering

1. En **Clustering**, selecciona una versión preparada con **Agrupamiento** y sin objetivo.
2. Verifica que contenga al menos dos variables de entrada y varias filas. Excluye identificadores únicos al preparar los datos.

### U12.03 · Cómo configurar y ejecutar K-Means

**Fuente** Manual de Usuario § 12.3 · Entrenamiento de modelos de clustering

1. En **Clustering**, selecciona el conjunto y elige **K-Means Clustering**.
2. En **Número de Clusters (K)** elige cuántos grupos buscar. Ajusta **Iteraciones Máximas** según la convergencia.
3. Pulsa **Iniciar Entrenamiento**. Verifica la cantidad de grupos y consulta el mapa cuando termine.

### U12.04 · Cómo configurar y ejecutar DBSCAN

**Fuente** Manual de Usuario § 12.4 · Entrenamiento de modelos de clustering

1. En **Clustering**, elige la versión de datos y selecciona **DBSCAN**.
2. Ajusta **Epsilon** y **Muestras Mínimas** según la escala y la densidad de las observaciones. Usa el separador decimal que acepte tu navegador.
3. Pulsa **Iniciar Entrenamiento**. Revisa cuántos grupos encontró y qué registros aparecen como ruido, con identificador -1.

### U12.05 · Cómo configurar y ejecutar Gaussian Mixture Models

**Fuente** Manual de Usuario § 12.5 · Entrenamiento de modelos de clustering

1. Abre **Clustering**, selecciona los datos y elige **Gaussian Mixture Models**.
2. Indica el número de componentes en **Número de Clusters (K)** y el límite de iteraciones.
3. Pulsa **Iniciar Entrenamiento**. Revisa los perfiles y la separación de los grupos en el mapa.

### U12.06 · Cómo definir grupos e iteraciones en K-Means y GMM

**Fuente** Manual de Usuario § 12.6 · Entrenamiento de modelos de clustering

1. En **Clustering**, empieza con una cantidad de grupos menor que la de observaciones y compatible con los ejemplos distintos.
2. Establece las iteraciones máximas. Conserva la misma tabla y compara distintas cantidades de grupos.
3. Revisa si cada grupo tiene un perfil interpretable. El número asignado a un grupo puede cambiar entre ejecuciones.

### U12.07 · Cómo ajustar el radio y las muestras mínimas de DBSCAN

**Fuente** Manual de Usuario § 12.7 · Entrenamiento de modelos de clustering

En **Clustering → DBSCAN**, revisa los registros marcados como ruido. Si casi todos quedan fuera, prueba un radio mayor o menos muestras mínimas. Si todo queda en un grupo, prueba un radio menor. Cambia un parámetro por vez. El radio se aplica a variables ajustadas a una escala común.

### U12.08 · Cómo interpretar las métricas de agrupamiento

**Fuente** Manual de Usuario § 12.8 · Entrenamiento de modelos de clustering

**Grupos** indica cuántos grupos se encontraron sin contar el ruido de DBSCAN. **Silhouette** próximo a 1 sugiere separación, cerca de 0 indica solapamiento y un valor negativo sugiere asignaciones dudosas. Si hay menos de dos grupos, un cero puede indicar que no se pudo calcular la medida.

Si **Historial de modelos** presenta Davies-Bouldin, un valor menor suele indicar grupos más separados. Compara la inercia solo entre ajustes de K-Means sobre la misma tabla. En otros métodos el monitor puede reflejar una medida diferente.

### U12.09 · Cómo leer el Mapa de Clusters (PCA)

**Fuente** Manual de Usuario § 12.9 · Entrenamiento de modelos de clustering

1. En el resultado de **Clustering**, identifica los colores de los grupos y observa si se mezclan.
2. Compara el mapa con los perfiles. La proyección resume varias columnas en dos ejes y representa hasta 1 000 puntos. La distancia visible puede ocultar diferencias del conjunto completo.

### U12.10 · Cómo asignar nombres a los grupos

**Fuente** Manual de Usuario § 12.10 · Entrenamiento de modelos de clustering

1. En **Clustering → Interpretación y Etiquetado**, compara los valores de cada grupo.
2. Escribe un nombre descriptivo en **Nombre grupo...** según el perfil del grupo.
3. Pulsa la marca **Confirmar nombre** o Intro en cada campo. Confirma los nombres antes de exportar o guardar.

### U12.11 · Cómo revisar datos etiquetados

**Fuente** Manual de Usuario § 12.11 · Entrenamiento de modelos de clustering

1. En los resultados de **Clustering**, abre la sección **Vista de Datos Etiquetados**.
2. Compara varias filas con el grupo y su nombre. La muestra contiene hasta 200 registros. En DBSCAN, el valor -1 puede identificar registros sin grupo.

### U12.12 · Cómo exportar el agrupamiento a Excel

**Fuente** Manual de Usuario § 12.12 · Entrenamiento de modelos de clustering

1. En **Clustering**, confirma las etiquetas y pulsa **Exportar Excel**.
2. Abre el libro y revisa **Cluster_ID** y **Cluster_Name**. Compara las primeras filas con el original y verifica el total.
3. Si tienes más de 1 000 filas, revisa las asignaciones posteriores. La exportación puede rellenar con -1 cuando falta información del mapa. Para comprobar la asignación, aplica el modelo guardado y descarga el detalle del historial de inferencias.

### U12.13 · Cómo guardar un modelo o configuración de clustering

**Fuente** Manual de Usuario § 12.13 · Entrenamiento de modelos de clustering

1. Tras el entrenamiento, pulsa **Guardar Modelo** para K-Means o GMM, o **Guardar Config** para DBSCAN.
2. Elige **Nuevo** e indica el nombre, o **Existente** y selecciona un modelo compatible.
3. Describe qué incluye el modelo y por qué se creó. Para una versión adicional explica el cambio y su motivo. Ambos campos son obligatorios.
4. Pulsa **Confirmar Guardado**. Revisa la versión en **Historial de modelos** y comprueba su disponibilidad en el catálogo.

## U13 · Guardado, versiones e historial de modelos

### U13.01 · Cómo guardar un modelo nuevo

**Siguiente** U20.06
**Fuente** Manual de Usuario § 13.1 · Guardado, versiones e historial de modelos

1. Al finalizar un entrenamiento en **Administración**, pulsa **Guardar Modelo** o **Guardar Config** para DBSCAN.
2. Marca **Nuevo**. Escribe un nombre que distinga el proyecto y la tarea. Evita nombres existentes porque pueden agrupar versiones.
3. Completa **¿Qué incluye esta primera versión?** con los datos y el método utilizados. En **¿Por qué se creó?** indica para qué servirá el modelo. Ambos campos son obligatorios y admiten hasta 1 000 caracteres cada uno.
4. Pulsa **Confirmar** o **Confirmar Guardado**. Espera el mensaje y verifica el registro en **Historial de modelos**.

### U13.02 · Guardar una nueva versión de un modelo existente · Comentarios obligatorios sobre el cambio y su motivo

**Siguiente** U20.06
**Fuente** Manual de Usuario § 13.2 · Guardado, versiones e historial de modelos

1. Entrena con una preparación compatible y abre la ventana de guardado.
2. Elige **Existente**. Selecciona el nombre que deseas ampliar. Si la opción está deshabilitada, comprueba que exista un modelo del mismo tipo.
3. Completa **¿Qué cambió?** y **¿Por qué se hizo el cambio?** antes de confirmar. Evita incluir datos personales.
4. Ambos campos son obligatorios y admiten hasta 1 000 caracteres cada uno. Confirma el guardado. Comprueba que la nueva versión aparece junto a la anterior en el catálogo.

### U13.03 · Numeración de versiones v1, v2 y v3 por modelo en el catálogo de inferencia

**Fuente** Manual de Usuario § 13.3 · Guardado, versiones e historial de modelos

En **Inferencia → Todos los modelos**, elige un modelo y consulta sus versiones. La primera se identifica como **v1**, la siguiente como **v2** y así sucesivamente. La numeración se aplica por modelo, también a las versiones anteriores. Registra nombre y versión. La etiqueta **Más reciente** indica el orden de registro, no la calidad.

### U13.04 · Cómo abrir Historial de modelos

**Fuente** Manual de Usuario § 13.4 · Guardado, versiones e historial de modelos

1. Entra en **Administración** y pulsa **Historial de modelos**.
2. Comprueba que estás en **Historial de entrenamientos**. La lista registra operaciones de guardado. Las consultas a modelos ya creados aparecen en **Inferencia → Historial de uso**.

### U13.05 · Cómo buscar por nombre, versión o Run ID

**Fuente** Manual de Usuario § 13.5 · Guardado, versiones e historial de modelos

1. En **Historial de modelos**, escribe parte del nombre, la versión o el identificador de ejecución en **Nombre, versión o Run ID...**.
2. Espera la actualización automática del listado y revisa las coincidencias. Usa **Limpiar filtros** si un filtro anterior oculta registros.

### U13.06 · Cómo filtrar entrenamientos por tipo, estado y fecha

**Fuente** Manual de Usuario § 13.6 · Guardado, versiones e historial de modelos

1. Abre **Administración → Historial de modelos**. Elige **Tipo de modelo** y **Estado**.
2. Acota el intervalo con **Desde** y **Hasta**, y espera a que se actualice el listado. La búsqueda muestra hasta 200 registros. Si falta una ejecución antigua, acota las fechas.
3. Pulsa **Limpiar filtros** para retirar las restricciones.

### U13.07 · Cómo interpretar el estado del guardado

**Fuente** Manual de Usuario § 13.7 · Guardado, versiones e historial de modelos

**Guardado** indica guardado satisfactorio. **Fallido** señala un fallo. Abre **Ver** para consultar el error antes de repetir. **En curso** indica que aún no figura un cierre. Actualiza la búsqueda y comprueba el catálogo antes de enviar otra solicitud de guardado.

### U13.08 · Ver el comentario del investigador, el motivo y los detalles de una versión guardada

**Siguiente** U13.12
**Fuente** Manual de Usuario § 13.8 · Guardado, versiones e historial de modelos

1. En **Historial de modelos**, pulsa la fila o **Ver**.
2. En **Comentario de versión**, lee las explicaciones del investigador para identificar el cambio y su motivo. Algunas versiones antiguas carecen de notas. Abre **Datos de la ejecución**. Comprueba autor, versión, datos de entrada, filas, variables, objetivo y duración cuando estén disponibles.
3. Consulta **Métricas y resultados** e **Hiperparámetros**. Despliega **Datos técnicos (JSON)** para ver los valores originales. Si falló el guardado, conserva el mensaje y el Run ID.

### U13.09 · Cómo localizar los datos utilizados en un entrenamiento

**Fuente** Manual de Usuario § 13.9 · Guardado, versiones e historial de modelos

1. En el detalle de **Historial de modelos**, despliega **Datos de la ejecución** y busca **Conjunto de datos**.
2. Pulsa el nombre enlazado para abrir **Archivos**. Comprueba el nombre destacado y el identificador.
3. Si no aparece un enlace, busca el nombre en **Procesados**. Si el conjunto ya no está disponible, consulta al responsable del entrenamiento.

### U13.10 · Cómo comparar dos versiones del mismo modelo

**Fuente** Manual de Usuario § 13.10 · Guardado, versiones e historial de modelos

1. En **Administración → Historial de modelos**, busca el modelo y pulsa **Ver** en una ejecución con estado **Guardado**.
2. Pulsa **Comparar versiones**. Elige la versión de referencia en **A** y la que quieres evaluar en **B**. Puedes invertirlas con el botón de las dos flechas.
3. Elige la métrica del gráfico y contrasta **Datos e hiperparámetros** de ambas versiones. Lee la columna **Cambio**. El cálculo resta A de B antes de redondear. En métricas porcentuales la diferencia se expresa en puntos porcentuales (pp). Un MAE menor indica menos error.
4. Revisa **Datos e hiperparámetros**. Comprueba el objetivo, las filas, las variables y el reparto de prueba. Si aparece una advertencia, verifica las condiciones antes de atribuir la diferencia al algoritmo.

Si solo hay una versión, guarda otro entrenamiento con la opción **Existente** y selecciona el mismo modelo. El historial compara versiones guardadas correctamente, aunque los filtros oculten alguna de ellas.

Un guion indica que falta un valor o que la diferencia no se puede calcular. Las duraciones antiguas de 0 segundos se redondearon al guardar. No permiten determinar qué versión fue más rápida.

### U13.11 · Cómo evaluar un solo modelo y consultar sus métricas sin comparar versiones

**Siguiente** U13.12
**Fuente** Manual de Usuario §§ 9.7–9.8, 10–13 · Evaluación individual

Sí, puedes evaluar un solo modelo. Si acabas de entrenarlo, revisa las métricas finales del monitor. Si ya lo guardaste, abre **Administración → Historial de modelos → Ver → Métricas y resultados**. Solo necesitas otra versión si quieres comparar.

### U13.12 · Interpretar los resultados de un modelo según su tarea

**Siguiente** U13.13
**Fuente** Manual de Usuario §§ 10.8, 11.9–11.10 y 12.8 · Métricas

Para predicción, revisa el error absoluto medio (MAE) y R². En clasificación, consulta exactitud, F1 y la matriz de confusión. En clustering, revisa la silueta y los perfiles de grupo. Para decidir si el modelo te sirve, considera el objetivo y el coste de los errores.

### U13.13 · Guardar tras evaluar el entrenamiento

**Siguiente** U20.06
**Fuente** Manual de Usuario §§ 13.1–13.2 · Guardado

Si los resultados te sirven, pulsa **Guardar Modelo** o **Guardar Config** según la tarea. Elige **Nuevo** para crear un modelo o **Existente** para añadir una versión. Explica qué incluye o qué cambió y por qué. Confirma el guardado y comprueba la versión en el historial.

## U14 · Catálogo de modelos para inferencia

### U14.01 · ¿Qué es una inferencia y cuándo usarla?

**Fuente** Manual de Usuario § 14.1 · Catálogo de modelos para inferencia

Una inferencia aplica un modelo guardado a registros nuevos. Úsala cuando ya tengas una versión adecuada y necesites obtener valores, categorías o grupos. No hace falta volver a entrenar ni cargar la tabla nueva en Ingesta.

### U14.02 · Cómo acceder al panel de Inferencia

**Fuente** Manual de Usuario § 14.2 · Catálogo de modelos para inferencia

1. Inicia sesión con una cuenta de D-Science.
2. En la barra superior, elige **Inferencia**. Comprueba que aparece **Inferencia** con la lista de modelos y un buscador.

### U14.03 · Cómo consultar Todos los modelos

**Fuente** Manual de Usuario § 14.3 · Catálogo de modelos para inferencia

1. En el menú lateral de **Inferencia**, pulsa **Todos los modelos**.
2. Borra el texto de búsqueda y selecciona **Todos los tipos** en el desplegable para revisar el catálogo completo.

### U14.04 · Cómo buscar un modelo por nombre

**Fuente** Manual de Usuario § 14.4 · Catálogo de modelos para inferencia

1. En **Inferencia**, escribe una parte del nombre en **Buscar modelo...**.
2. Comprueba los modelos coincidentes. Si no aparecen resultados, pulsa **Limpiar Filtros** y prueba con un fragmento más corto.

### U14.05 · Cómo filtrar el catálogo por tipo de problema

**Fuente** Manual de Usuario § 14.5 · Catálogo de modelos para inferencia

1. Desde **Inferencia**, selecciona **Predicción Numérica**, **Clasificación** o **Clustering** en el menú lateral.
2. Para filtrar con el desplegable, entra en **Todos los modelos** y selecciona la tarea en **Todos los tipos**. Borra cualquier búsqueda que restrinja los resultados.

### U14.06 · Cómo identificar la versión y el algoritmo de un modelo

**Fuente** Manual de Usuario § 14.6 · Catálogo de modelos para inferencia

1. En **Inferencia**, selecciona el modelo de la lista y lee la tarea, las versiones y sus fechas.
2. Para identificar el algoritmo de un clasificador, consulta **Administración → Historial de modelos → Ver → Hiperparámetros** si tienes acceso. El catálogo identifica la tarea y puede omitir el algoritmo concreto.
3. Si tu cuenta solo permite inferencia, confirma con el responsable del modelo qué versión y qué columnas debes utilizar.

### U14.07 · Cómo seleccionar una versión para nuevos datos

**Siguiente** U20.07
**Fuente** Manual de Usuario § 14.7 · Catálogo de modelos para inferencia

1. En **Todos los modelos**, busca el nombre y comprueba la versión.
2. Pulsa **Ejecutar inferencia** junto a la versión elegida. Carga el CSV o XLSX con las columnas de entrada del modelo y pulsa **Predecir Valor**, **Clasificar** o **Asignar Grupos**, según la tarea.
3. Si el nombre o la versión no coinciden, pulsa **Volver a modelos** antes de cargar el archivo.

### U14.08 · Cómo preparar un archivo compatible con un modelo guardado

**Fuente** Manual de Usuario § 14.8 · Catálogo de modelos para inferencia

1. Consigue la lista de variables usadas por la versión seleccionada. Conserva los mismos encabezados, unidades y escritura de categorías.
2. Prepara una fila por registro nuevo. Omite la columna que el modelo debe estimar y los campos excluidos al entrenar. Guarda como CSV separado por comas o XLSX.
3. Haz una prueba con pocas filas conocidas. Si aparece un aviso de columnas incompatibles, compara los encabezados con la plantilla de entrenamiento y selecciona la versión correcta. Confirma las unidades y los valores antes de enviar el lote completo.

### U14.09 · Cómo documentar una inferencia antes de ejecutarla

**Fuente** Manual de Usuario § 14.9 · Catálogo de modelos para inferencia

En predicción, clasificación y clustering, carga el archivo y escribe una nota opcional de hasta 1 000 caracteres. Identifica el lote, su finalidad y el criterio de revisión. La nota acompaña a la ejecución y se puede buscar en **Historial de uso**. Evita claves y datos sensibles.

## U15 · Inferencia de predicción numérica

### U15.01 · Cómo seleccionar un modelo numérico

**Fuente** Manual de Usuario § 15.1 · Inferencia de predicción numérica

1. En **Inferencia → Predicción Numérica**, busca el nombre y confirma la versión.
2. Pulsa **Ejecutar inferencia**. Comprueba que el título dice **Predicción** y que aparece **Archivo de Entrada**.

### U15.02 · Cómo cargar un CSV o Excel para predecir

**Fuente** Manual de Usuario § 15.2 · Inferencia de predicción numérica

1. En **Archivo de Entrada**, elige un CSV o XLSX de hasta 20 MB. Incluye la cabecera y las variables del entrenamiento en las mismas unidades.
2. Comprueba el nombre mostrado y espera el aviso de archivo listo. Si se indican encabezados faltantes, corrige la copia local y selecciónala de nuevo.

### U15.03 · Cómo ejecutar una predicción numérica

**Fuente** Manual de Usuario § 15.3 · Inferencia de predicción numérica

1. En **Predicción**, revisa nombre, versión y archivo de entrada.
2. Pulsa **Predecir Valor** y espera mientras se muestra «Validando y procesando...».
3. Confirma el aviso de finalización y localiza **Resultados (Vista Previa)**.

### U15.04 · Cómo interpretar los valores numéricos obtenidos

**Fuente** Manual de Usuario § 15.4 · Inferencia de predicción numérica

La columna **Valor_Predicho** contiene la estimación para cada fila, redondeada a dos decimales. Interpreta la cantidad en las unidades del objetivo original. Un decimal puede ser una estimación válida. Comprueba valores negativos o fuera de rango antes de emplearlos.

### U15.05 · Cómo comprobar la vista previa de predicción

**Fuente** Manual de Usuario § 15.5 · Inferencia de predicción numérica

1. En **Resultados (Vista Previa)**, compara los valores de entrada de las primeras filas con el archivo original.
2. Localiza **Valor_Predicho** y verifica la cantidad de filas mostradas. La vista previa llega hasta 100 registros.

### U15.06 · Cómo descargar una predicción numérica

**Fuente** Manual de Usuario § 15.6 · Inferencia de predicción numérica

1. En los resultados pulsa **Descargar Excel** o **Exportar reporte** para obtener la muestra en CSV o PDF.
2. Para obtener todas las filas, abre **Inferencia → Historial de uso**, identifica la ejecución por fecha y versión, pulsa **Ver resultados** y descarga Excel o CSV.

## U16 · Inferencia de clasificación

### U16.01 · Cómo seleccionar un modelo de clasificación

**Fuente** Manual de Usuario § 16.1 · Inferencia de clasificación

1. En **Inferencia → Clasificación**, localiza el clasificador y su versión.
2. Pulsa **Ejecutar inferencia** y revisa el nombre en el título de la pantalla de clasificación.

### U16.02 · Cómo cargar registros para clasificar

**Fuente** Manual de Usuario § 16.2 · Inferencia de clasificación

1. En el formulario de **Clasificación**, selecciona el CSV o XLSX que contiene los registros nuevos.
2. Revisa que las columnas coincidan con las variables de entrenamiento. Omite la columna objetivo.

### U16.03 · Cómo ejecutar una clasificación

**Fuente** Manual de Usuario § 16.3 · Inferencia de clasificación

1. Comprueba el nombre y la versión del clasificador que aparece en pantalla.
2. Pulsa **Clasificar** y espera hasta ver la tabla. Si la sesión expiró, vuelve a entrar y consulta el historial antes de repetir.

### U16.04 · Cómo interpretar la categoría y la confianza

**Fuente** Manual de Usuario § 16.4 · Inferencia de clasificación

**Predicción** identifica la categoría que recibió cada fila. Si aparece un código, consulta la correspondencia del modelo antes de asignarle significado. Otros modelos pueden usar códigos distintos.

Si aparece **Confianza**, el porcentaje expresa el grado de confianza que el modelo asigna a esa predicción. Una confianza alta en una fila no significa que se haya verificado su categoría ni describe la exactitud global del clasificador.

### U16.05 · Cómo consultar la vista previa de clasificación

**Fuente** Manual de Usuario § 16.5 · Inferencia de clasificación

1. En **Resultados (Vista Previa)**, localiza la categoría y comprueba la fila de origen.
2. Compara los recuentos visibles con la muestra. Solo se muestran hasta 100 registros, por lo que la distribución del archivo completo puede ser distinta.

### U16.06 · Cómo descargar los resultados de clasificación

**Fuente** Manual de Usuario § 16.6 · Inferencia de clasificación

1. Para la muestra, pulsa **Descargar Excel** o elige CSV o PDF en **Exportar reporte**.
2. Para el conjunto completo, abre **Historial de uso** y elige **Ver resultados** en la fila del clasificador. Comprueba la versión y la cantidad de registros. Elige Descargar CSV o Descargar Excel.

## U17 · Inferencia de clustering

### U17.01 · Cómo seleccionar un modelo de clustering

**Fuente** Manual de Usuario § 17.1 · Inferencia de clustering

1. En **Inferencia → Clustering**, busca el modelo de agrupamiento y verifica su versión.
2. Pulsa **Ejecutar inferencia**. Comprueba que aparece el título **Segmentación** con el nombre del modelo.

### U17.02 · Cómo cargar nuevos datos para segmentación

**Fuente** Manual de Usuario § 17.2 · Inferencia de clustering

1. En **Segmentación**, selecciona un CSV o XLSX de hasta 25 MB.
2. Conserva las mismas variables y unidades que se usaron para formar los grupos. Omite cualquier número de grupo.
3. Pulsa **Asignar Grupos** y revisa **Datos Segmentados**.

### U17.03 · Cómo ejecutar la asignación de grupos

**Fuente** Manual de Usuario § 17.3 · Inferencia de clustering

1. En **Inferencia → Clustering**, elige la versión y pulsa **Ejecutar inferencia**. Carga los datos nuevos en **Segmentación**.
2. Pulsa **Asignar Grupos**. Espera a que aparezca **Datos Segmentados**. Si no hay filas, revisa que la tabla incluya datos después de la cabecera.

### U17.04 · Cómo interpretar los grupos asignados y sus etiquetas

**Fuente** Manual de Usuario § 17.4 · Inferencia de clustering

Lee **Grupo Asignado**. Puede aparecer un nombre elegido durante el entrenamiento o un identificador de grupo. El número identifica un grupo dentro de una versión. No establece un orden de calidad ni garantiza equivalencia entre versiones.

En modelos DBSCAN, la inferencia utiliza la etiqueta del ejemplo de entrenamiento más cercano. El valor -1 puede señalar ruido. La asignación a registros nuevos no vuelve a formar grupos con todo el archivo.

### U17.05 · Cómo consultar los datos segmentados

**Fuente** Manual de Usuario § 17.5 · Inferencia de clustering

1. En **Datos Segmentados**, compara el grupo asignado con las variables de cada registro.
2. Revisa más de una fila por grupo y confirma que los perfiles son razonables. La pantalla presenta hasta 100 filas.

### U17.06 · Cómo descargar una segmentación

**Fuente** Manual de Usuario § 17.6 · Inferencia de clustering

1. Pulsa **Descargar Excel** o usa **Exportar reporte** para la vista previa.
2. Para todas las filas entra a **Historial de uso → Ver resultados**. Descarga el CSV o Excel. Revisa el nombre de grupo y el campo **ID_Grupo** en el archivo descargado.

## U18 · Exportación de resultados e historial de uso

### U18.01 · Cómo descargar una vista previa en Excel

**Fuente** Manual de Usuario § 18.1 · Exportación de resultados e historial de uso

1. En una inferencia finalizada, pulsa **Descargar Excel**.
2. Abre el archivo XLSX descargado. Compara encabezados y filas con la tabla que ves en pantalla. Para más de 100 registros, usa la descarga de **Historial de uso**.

### U18.02 · Cómo exportar una vista previa en CSV

**Fuente** Manual de Usuario § 18.2 · Exportación de resultados e historial de uso

1. En los resultados de predicción, clasificación o clustering, pulsa **Exportar reporte → Descargar CSV**.
2. Importa el archivo en tu aplicación de hojas de cálculo usando coma como separador. Revisa que la cabecera se distribuya en varias columnas.

### U18.03 · Cómo guardar un reporte de inferencia en PDF

**Fuente** Manual de Usuario § 18.3 · Exportación de resultados e historial de uso

1. En los resultados, abre **Exportar reporte**. Pulsa **Descargar PDF** en predicción o **Exportar a PDF (imprimir)** en clasificación o clustering.
2. Si el navegador pide permiso para abrir una ventana, permítelo para D-Science. En la ventana de impresión elige **Guardar como PDF** o la impresora PDF disponible.
3. Comprueba las páginas y columnas. Usa orientación horizontal si la tabla es ancha. Guarda el archivo y vuelve a abrirlo para comprobarlo.

### U18.04 · Cómo distinguir la muestra del archivo completo

**Fuente** Manual de Usuario § 18.4 · Exportación de resultados e historial de uso

Los botones de la pantalla de resultados trabajan con la vista previa. Para recuperar todas las filas almacenadas, abre **Inferencia → Historial de uso** y utiliza la acción **Ver resultados** de esa ejecución.

### U18.05 · Límites de filas en los reportes

**Fuente** Manual de Usuario § 18.5 · Exportación de resultados e historial de uso

La vista previa contiene hasta 100 filas. Aunque el reporte PDF indique un límite de 500, solo puede incluir las filas disponibles en la vista. El detalle histórico contiene todas las filas almacenadas.

### U18.06 · Cómo acceder al Historial de uso

**Fuente** Manual de Usuario § 18.6 · Exportación de resultados e historial de uso

1. Entra en **Inferencia** y pulsa **Historial de uso** en el menú lateral.
2. Comprueba el título **Historial de Inferencias**. Los perfiles de usuario e investigador consultan sus propias ejecuciones. El administrador puede consultar las de otras cuentas.

### U18.07 · Cómo buscar una inferencia por modelo, nota o usuario

**Fuente** Manual de Usuario § 18.7 · Exportación de resultados e historial de uso

1. En **Historial de uso**, escribe el nombre del modelo o parte de la nota en **Buscar modelo o nota…**.
2. Si eres administrador, también puedes filtrar por nombre de usuario. Borra la búsqueda para recuperar las filas cargadas. El buscador actúa sobre las 50 ejecuciones más recientes disponibles para tu cuenta.

### U18.08 · Cómo identificar una ejecución anterior

**Fuente** Manual de Usuario § 18.8 · Exportación de resultados e historial de uso

1. En **Historial de Inferencias**, revisa la fecha y la hora de la fila.
2. Confirma nombre, tipo y versión del modelo. Si hay ejecuciones similares, contrasta la hora con la de tu archivo de entrada.

### U18.10 · Historial de uso · Ver todas las filas en línea y editar la nota de una inferencia realizada

**Fuente** Manual de Usuario § 18.9 · Exportación de resultados e historial de uso

1. En **Inferencia → Historial de uso**, pulsa **Ver resultados**. Comprueba el modelo y la versión en el encabezado.
2. Lee el intervalo bajo la tabla. Cada página muestra hasta 25 filas. Usa **Anterior** y **Siguiente** para recorrerlas. En tablas anchas, desplázate horizontalmente.
3. Si realizaste la inferencia, puedes editar o borrar el texto de tu nota y pulsar **Guardar nota**. Comprueba el cambio al volver a la lista.

### U18.11 · Permisos para modificar la nota de una inferencia de otra persona

**Fuente** Manual de Usuario § 18.9 · Exportación de resultados e historial de uso

No puedes cambiar ni borrar la nota de una inferencia ajena. Solo quien ejecutó la inferencia puede editarla. Incluso un administrador tiene acceso de solo lectura a las notas de otras cuentas. Pide a la persona que realizó la inferencia que corrija su nota en **Historial de uso**.

### U18.09 · Cómo volver a descargar resultados completos en CSV o Excel

**Fuente** Manual de Usuario § 18.10 · Exportación de resultados e historial de uso

1. En **Historial de uso**, pulsa **Ver resultados** en la fila adecuada.
2. Elige **Descargar Excel** o **Descargar CSV**.
3. Abre la descarga y cuenta las filas sin incluir el encabezado. Si aparece «No hay registros detallados», conserva la hora, el nombre y la versión para solicitar ayuda.

## U19 · Uso del asistente conversacional

### U19.01 · Cómo abrir y cerrar el asistente

**Fuente** Manual de Usuario § 19.1 · Uso del asistente conversacional

1. Pulsa **Asistente** en la barra superior de D-Science.
2. Localiza el encabezado **Asistente**. Para ocultar la ventana, pulsa la cruz **Cerrar**. Cerrar la ventana no equivale a cerrar la sesión de D-Science.

### U19.02 · Cómo consultar al asistente en modo invitado

**Fuente** Manual de Usuario § 19.2 · Uso del asistente conversacional

1. Desde la portada, abre el chat y comprueba que indique «No has iniciado sesión».
2. Escribe una pregunta y envíala. Copia cualquier respuesta que necesites antes de recargar o iniciar sesión. El historial de invitado es temporal.

### U19.03 · Cómo utilizar el asistente con una cuenta

**Fuente** Manual de Usuario § 19.3 · Uso del asistente conversacional

1. Pulsa **Ingresar** en el chat o inicia sesión desde D-Science.
2. Abre el asistente de nuevo y comprueba que diga «Conectado como» con tu nombre. Pulsa el icono **Conversaciones** y revisa **Mis conversaciones** antes de empezar.

### U19.04 · Cambiar el modelo de lenguaje del asistente en el chat de D-Science

**Fuente** Manual de Usuario § 19.4 · Uso del asistente conversacional

1. En la parte inferior del asistente, despliega **Modelo**.
2. El modelo predeterminado es Gemma 4 E2B (`gemma4:e2b`) cuando está disponible. Elige entre los modelos que ofrece Ollama. Si uno no responde, prueba otro disponible. Este selector es independiente del catálogo de Inferencia.

### U19.05 · Cómo enviar una pregunta y leer la respuesta

**Fuente** Manual de Usuario § 19.5 · Uso del asistente conversacional

1. En **Escribe un mensaje...**, plantea una pregunta concreta. Por ejemplo, «¿Cómo comparo dos errores MAE obtenidos con los mismos datos?».
2. Pulsa **Enviar** o Intro. Espera a que termine «Pensando» y revisa la respuesta.
3. Si falta contexto, formula otra pregunta. Contrasta las indicaciones con las opciones visibles de D-Science antes de cambiar datos o eliminar archivos.

### U19.06 · Cómo iniciar una conversación nueva

**Fuente** Manual de Usuario § 19.6 · Uso del asistente conversacional

1. En el asistente, abre **Conversaciones** y pulsa **Nuevo Chat**.
2. Comprueba que aparece una conversación seleccionada en **Mis conversaciones**. Escribe la primera pregunta para comenzar el nuevo tema.

### U19.07 · Cómo consultar conversaciones anteriores

**Fuente** Manual de Usuario § 19.7 · Uso del asistente conversacional

1. Inicia sesión con la cuenta que utilizaste para conversar y abre **Asistente → Conversaciones**.
2. Selecciona el título correspondiente en **Mis conversaciones**. Comprueba que aparecen los mensajes esperados antes de enviar una continuación.

### U19.08 · Cómo cambiar el nombre de una conversación

**Fuente** Manual de Usuario § 19.8 · Uso del asistente conversacional

1. En **Mis conversaciones**, pulsa el lápiz **Renombrar** junto al título.
2. Escribe un nombre breve, por ejemplo «Comparación de modelos». Pulsa Intro para confirmar o Esc para cancelar.
3. Comprueba que el nuevo nombre aparece en la lista.

### U19.09 · Cómo conservar el historial del asistente

**Fuente** Manual de Usuario § 19.9 · Uso del asistente conversacional

1. Antes de escribir mensajes que necesites recuperar, comprueba que aparezca «Conectado como».
2. Después de recibir la respuesta, vuelve a seleccionar la conversación para verificar su contenido. Al iniciar otra sesión usa la misma cuenta. No presupongas que el chat temporal se transferirá al iniciar sesión.

### U19.10 · Qué hacer si el asistente no responde

**Fuente** Manual de Usuario § 19.10 · Uso del asistente conversacional

1. Comprueba tu conexión y espera a que termine el indicador de actividad. Copia el texto pendiente antes de recargar.
2. Vuelve a abrir el asistente, revisa el selector **Modelo** y prueba una pregunta breve. Si usas el historial, verifica la cuenta activa.
3. Si falla de nuevo, informa del nombre mostrado del modelo, el mensaje de error y la hora. Evita compartir claves o información privada en el chat o en capturas de soporte.

### U19.11 · Cómo obtener ayuda del manual en el chat

**Fuente** Manual de Usuario § 19.11 · Uso del asistente conversacional

1. Indica la pantalla, la acción y el problema. Por ejemplo, «En Inferencia, ¿cómo descargo todas las filas de una clasificación?». El asistente busca instrucciones en el manual de usuario. Las tesis se consultan en Documentación.
2. Para profundizar, mantén el hilo y pregunta «¿Y cómo guardo una nota en esa ejecución?». El asistente puede aprovechar información anterior o consultar otra sección.
3. Si cambias de tarea, nombra la nueva pantalla o abre un chat nuevo. Un saludo activa la bienvenida. Las consultas ajenas a D-Science quedan fuera del alcance del asistente.
4. Si la respuesta resulta insuficiente, precisa tu rol y el texto del aviso sin incluir credenciales. Comprueba las instrucciones en el manual antes de realizar cambios. En algunas instalaciones se pueden desplegar los fragmentos consultados. En producción suelen permanecer ocultos.

### U19.12 · Cómo distinguir la ayuda del chat de una inferencia

**Fuente** Manual de Usuario § 19.12 · Uso del asistente conversacional

Para calcular resultados sobre un archivo, abre **Inferencia**, selecciona el modelo entrenado y carga los datos en su formulario. El selector del chat cambia quién responde tus consultas. No cambia la versión que procesa tu archivo.

## U20 · Tutoriales completos de uso

### U20.01 · Cómo preparo mis datos para entrenar un modelo

**Siguiente** U09.09
**Fuente** Manual de Usuario § 20.1 · Tutoriales completos de uso

1. En **Administración → Ingesta**, selecciona tu CSV o XLSX y pulsa **Iniciar Ingesta**.
2. En **Preprocesamiento**, elige el documento de origen y la tarea. Marca las variables útiles. Indica la columna objetivo para predicción o clasificación.
3. Escribe un nombre para el conjunto y pulsa **Ejecutar Procesamiento**. Verifica el resultado en **Archivos → Procesados**.

### U20.02 · Cómo entrenar un modelo de predicción numérica

**Fuente** Manual de Usuario § 20.2 · Tutoriales completos de uso

1. En **Administración → Predicción**, selecciona un conjunto procesado para predicción y confirma la columna numérica que quieres estimar.
2. Elige el algoritmo y configura sus parámetros y la proporción de entrenamiento según tus datos. Pulsa **Iniciar Entrenamiento**.
3. Revisa los errores y R². Al guardar, describe qué incluye o cambia la versión y por qué. Para aplicarla, abre **Inferencia → Predicción numérica** y elige el modelo y su versión.

### U20.03 · Cómo entrenar un clasificador desde cero y usar el modelo de clasificación

**Fuente** Manual de Usuario § 20.3 · Tutoriales completos de uso

1. En **Administración**, carga la tabla en **Ingesta**. En **Preprocesamiento** elige **Clasificación**, indica la categoría objetivo y ejecuta el procesamiento. Abre **Clasificación** y selecciona el conjunto preparado.
2. Elige el algoritmo y ajusta la partición para que haya ejemplos de cada clase en entrenamiento y prueba. Pulsa **Iniciar Entrenamiento**.
3. Revisa las métricas y la matriz de confusión. Guarda el modelo y explica qué incluye o cambia la versión y por qué. Para aplicarlo a otras filas, elige la versión en **Inferencia → Clasificación**.

### U20.04 · Cómo entrenar un modelo de clustering

**Fuente** Manual de Usuario § 20.4 · Tutoriales completos de uso

1. En **Administración → Preprocesamiento**, elige **Agrupamiento** y prepara las variables sin columna objetivo.
2. Abre **Clustering**, selecciona el conjunto y elige un algoritmo. Configura los parámetros disponibles según los datos y pulsa **Iniciar Entrenamiento**.
3. Revisa la distribución de grupos y sus métricas. Asigna etiquetas descriptivas y guarda el modelo o su configuración explicando el cambio y su motivo.

### U20.05 · Cómo guardar una nueva versión de un modelo existente

**Fuente** Manual de Usuario § 20.5 · Tutoriales completos de uso

1. Entrena con un conjunto compatible y revisa el resultado.
2. Pulsa **Guardar Modelo**, elige **Existente** y selecciona el modelo que quieres actualizar. Explica qué cambió y por qué. Confirma el guardado.
3. En **Administración → Historial de modelos**, abre el detalle y pulsa **Comparar versiones** para revisar las diferencias.

### U20.06 · Cómo hago una inferencia

**Siguiente** U20.07
**Consultas** Cómo hacer una inferencia | Cómo realizo una inferencia | Cómo realizar una inferencia | Cómo uso un modelo entrenado
**Fuente** Manual de Usuario § 20.6 · Tutoriales completos de uso

1. Abre **Inferencia**, elige el modelo y pulsa **Ejecutar inferencia** en la versión que necesitas.
2. Carga tu archivo con las mismas columnas de entrada que se usaron para entrenar. Si quieres, añade una nota.
3. Pulsa el botón de predicción, clasificación o asignación de grupos. Revisa la vista previa o descarga los resultados.

### U20.07 · Cómo generar un reporte y recuperar todos los resultados

**Fuente** Manual de Usuario § 20.7 · Tutoriales completos de uso

1. Ejecuta la inferencia y anota el modelo, la versión y la hora.
2. En la vista previa abre **Exportar reporte** y elige el formato. El reporte puede mostrar solo una parte del lote.
3. En **Historial de uso**, localiza la misma ejecución y pulsa **Ver resultados**. Selecciona **Descargar Excel** o **Descargar CSV**. Comprueba el número de filas frente al archivo de entrada.

### U20.08 · Cómo crear una cuenta de investigador y comprobar sus permisos

**Fuente** Manual de Usuario § 20.8 · Tutoriales completos de uso

1. Inicia sesión como administrador y abre **Administración → Usuarios**. Usa una cuenta de prueba autorizada. Busca el correo para comprobar que no existe.
2. En **Nuevo Usuario**, introduce el nombre, correo y una contraseña única. Elige **Investigador** en **Rol de Acceso**.
3. Pulsa **Guardar Usuario**. Busca el correo completo y verifica que la fila indique Investigador.
4. Solicita a la persona que acceda con su propia cuenta y compruebe que dispone de **Inferencia**, **Ingesta** y **Preprocesamiento**. El menú **Usuarios** debe quedar reservado al administrador.
5. Si el rol es incorrecto, abre **Editar usuario**, corrígelo y pulsa **Actualizar Usuario**. Pide que vuelva a iniciar sesión.

## U21 · Preguntas frecuentes

### U21.01 · ¿Cómo obtengo una cuenta de D-Science?

**Fuente** Manual de Usuario § 21.1 · Preguntas frecuentes

Solicita el alta al administrador de tu organización. Indica nombre, correo y si necesitas aplicar modelos, entrenarlos o administrar cuentas. La pantalla de inicio de sesión no ofrece registro autónomo.

### U21.02 · ¿Por qué no puedo acceder al panel de Administración?

**Fuente** Manual de Usuario § 21.2 · Preguntas frecuentes

El perfil Usuario permite aplicar modelos en **Inferencia**. Para cargar datos y entrenar necesitas el perfil Investigador o Administrador. Si el administrador acaba de modificar tu rol, cierra sesión y vuelve a entrar.

### U21.03 · ¿Qué diferencia hay entre un archivo original y uno procesado?

**Fuente** Manual de Usuario § 21.3 · Preguntas frecuentes

El original conserva la tabla ingresada en **Raw Data**. Un procesado es una preparación con las variables elegidas y una tarea concreta. Puedes preparar varias versiones a partir del mismo archivo.

### U21.04 · ¿Es obligatorio preprocesar antes de entrenar?

**Fuente** Manual de Usuario § 21.4 · Preguntas frecuentes

Sí. Las pantallas de entrenamiento utilizan versiones procesadas. Si alguien ya preparó una versión compatible, selecciónala en **Dataset**. Para aplicar un modelo guardado basta con un archivo compatible de nuevos registros.

### U21.05 · ¿Qué diferencia hay entre predicción, clasificación y clustering?

**Fuente** Manual de Usuario § 21.5 · Preguntas frecuentes

Predicción devuelve una cantidad. Clasificación asigna una categoría conocida. Clustering encuentra grupos parecidos.

### U21.06 · ¿Cómo sé qué algoritmo utilizar?

**Fuente** Manual de Usuario § 21.6 · Preguntas frecuentes

Define primero la tarea. Como punto de partida, prueba regresión lineal para estimar cantidades, regresión logística para clases y K-Means si puedes proponer un número de grupos. Compara variantes con los mismos datos y considera el tipo de error que importa en tu trabajo.

### U21.07 · ¿Qué pasa si elijo mal la columna objetivo?

**Fuente** Manual de Usuario § 21.7 · Preguntas frecuentes

El entrenamiento puede terminar y responder a una pregunta diferente. Prepara otra versión en **Preprocesamiento** con el objetivo correcto, comprueba el campo TARGET y vuelve a entrenar. El cambio de preparación no modifica modelos ya guardados.

### U21.08 · ¿Puedo entrenar varios modelos con los mismos datos?

**Fuente** Manual de Usuario § 21.8 · Preguntas frecuentes

Sí. Utiliza el mismo conjunto procesado para probar algoritmos de la misma tarea. Si cambias de tarea o de objetivo, vuelve al original y crea otra preparación. Distingue las pruebas por nombre o versión.

### U21.09 · ¿Qué diferencia hay entre modelo nuevo y nueva versión?

**Fuente** Manual de Usuario § 21.9 · Preguntas frecuentes

**Nuevo** crea un modelo cuando el nombre está libre. **Existente** agrupa una versión adicional bajo un nombre ya utilizado. Si cambias la pregunta o las variables esperadas, usa un nombre diferente para evitar confusiones.

### U21.10 · ¿Qué diferencia hay entre entrenamiento e inferencia?

**Fuente** Manual de Usuario § 21.10 · Preguntas frecuentes

Durante el entrenamiento el sistema aprende patrones a partir de ejemplos. La inferencia aplica una versión guardada a datos nuevos. Los dos procesos tienen historiales distintos.

### U21.11 · ¿Puedo usar un modelo sin volver a entrenarlo?

**Fuente** Manual de Usuario § 21.11 · Preguntas frecuentes

Sí. En **Inferencia → Todos los modelos**, localiza la versión y pulsa **Ejecutar inferencia**. Utiliza los encabezados y las unidades que espera esa versión.

### U21.12 · ¿Puedo recuperar resultados de una inferencia anterior?

**Fuente** Manual de Usuario § 21.12 · Preguntas frecuentes

En **Inferencia → Historial de uso**, busca el nombre y la fecha. Pulsa **Ver resultados** y elige Excel o CSV. La pantalla carga hasta 50 ejecuciones recientes. Si necesitas una más antigua que no aparece, consulta al administrador.

### U21.13 · ¿Por qué el PDF tiene menos registros que la descarga histórica?

**Fuente** Manual de Usuario § 21.13 · Preguntas frecuentes

El PDF se genera con la vista previa de hasta 100 filas. La descarga de **Historial de uso** recupera el detalle almacenado. Para crear un PDF de todas las filas, descarga el Excel del historial y utiliza la impresión de tu aplicación de hojas de cálculo.

### U21.14 · ¿Se guardan las conversaciones con el asistente?

**Fuente** Manual de Usuario § 21.14 · Preguntas frecuentes

Con una sesión iniciada se asocian a tu cuenta y puedes abrirlas en **Mis conversaciones**. En modo invitado son temporales. Guarda cualquier texto que necesites antes de recargar la página o salir del modo invitado.

## U22 · Solución de problemas comunes

### U22.01 · No puedo iniciar sesión

**Fuente** Manual de Usuario § 22.1 · Solución de problemas comunes

1. Comprueba que utilizas el correo registrado, sin espacios sobrantes, y revisa las mayúsculas de la contraseña.
2. Si aparece «Usuario no encontrado», pide que verifiquen el correo. Si aparece «Contraseña incorrecta» y no la recuerdas, solicita al administrador un cambio de clave.

### U22.02 · Mi sesión ha expirado

**Fuente** Manual de Usuario § 22.2 · Solución de problemas comunes

1. Anota la tarea y el nombre del archivo o modelo. Conserva cualquier resultado visible que necesites.
2. Vuelve a iniciar sesión. Revisa el historial o el listado de archivos antes de repetir una operación que pudo quedar registrada.

### U22.03 · Aparece un mensaje de acceso no autorizado

**Fuente** Manual de Usuario § 22.3 · Solución de problemas comunes

1. Pulsa **Volver al Dashboard** y confirma que puedes abrir Inferencia.
2. Comprueba con el administrador el rol asignado. Un investigador puede preparar modelos, pero la gestión de usuarios requiere un administrador.

### U22.04 · El archivo no se carga o su formato no es compatible

**Fuente** Manual de Usuario § 22.4 · Solución de problemas comunes

1. Identifica si estás en **Ingesta** o en una pantalla de inferencia. Usa CSV o XLSX y revisa los límites de esa pantalla.
2. Reduce la prueba a una tabla pequeña con cabecera. En una carga múltiple, verifica en **Raw Data** qué archivos ya llegaron antes de reintentar.

### U22.05 · La vista previa muestra columnas incorrectas

**Fuente** Manual de Usuario § 22.5 · Solución de problemas comunes

1. Abre el CSV en un editor y comprueba la primera línea. Si todo aparece en una columna, vuelve a exportar con comas y revisa las comillas.
2. En Excel coloca la tabla en la primera hoja, sin título adicional. Si la vista previa no admite el libro, revisa el archivo en tu equipo antes de subirlo.

### U22.06 · No aparecen las columnas del documento seleccionado

**Fuente** Manual de Usuario § 22.6 · Solución de problemas comunes

1. En **Archivos → Raw Data**, pulsa **Refrescar** y confirma que la carga finalizó.
2. En **Preprocesamiento**, vuelve a seleccionar el documento. Si la tabla sigue vacía, comprueba que el original tenga cabecera y al menos una fila de datos.

### U22.07 · No puedo completar el preprocesamiento

**Fuente** Manual de Usuario § 22.7 · Solución de problemas comunes

1. En **Preprocesamiento**, completa **Documento Origen** y **Nombre de Versión**. Selecciona al menos dos columnas en **Usar**.
2. Para clasificación o predicción marca el objetivo y verifica TARGET. Para agrupamiento conserva dos o más entradas. Pulsa **Ejecutar Procesamiento** y anota el mensaje si falla.

### U22.08 · El conjunto procesado no aparece para entrenar

**Fuente** Manual de Usuario § 22.8 · Solución de problemas comunes

1. Busca el nombre de la versión en **Archivos → Procesados**. Comprueba el tipo de tarea.
2. Vuelve a abrir la pantalla de entrenamiento correspondiente. Si preparaste la tabla para otra tarea, crea una versión nueva desde el original.

### U22.09 · El entrenamiento se interrumpe o muestra un error

**Fuente** Manual de Usuario § 22.9 · Solución de problemas comunes

1. Anota conjunto, algoritmo, parámetros y mensaje. Comprueba que haya suficientes filas y columnas y que el objetivo sea válido.
2. En clasificación revisa ejemplos por clase y cantidad de vecinos. En clustering usa al menos dos variables y limita los grupos a los datos disponibles. Reintenta tras corregir la causa.

### U22.10 · No puedo guardar el modelo entrenado

**Fuente** Manual de Usuario § 22.10 · Solución de problemas comunes

1. Espera las métricas finales. Comprueba el nombre de modelo o la selección en **Existente**.
2. Busca en **Historial de modelos** la operación por hora y estado. Si figura Fallido, abre **Ver** y copia el mensaje. Si figura En curso, comprueba el catálogo antes de reintentar.

### U22.11 · El modelo guardado no aparece en Inferencia

**Fuente** Manual de Usuario § 22.11 · Solución de problemas comunes

1. Abre **Todos los modelos**, borra la búsqueda y selecciona **Todos los tipos**. Vuelve a abrir el catálogo si estaba abierto durante el guardado.
2. Pide al responsable que verifique Guardado, nombre y versión en **Historial de modelos**. Completar el monitor sin guardar no publica una versión.

### U22.12 · El archivo de inferencia contiene columnas incompatibles

**Fuente** Manual de Usuario § 22.12 · Solución de problemas comunes

1. Compara la cabecera con la plantilla de la versión exacta. Revisa tildes, espacios, mayúsculas, separador y unidades.
2. Corrige los encabezados o consigue los datos que faltan. Evita inventar ceros para pasar la validación. Prueba unas pocas filas antes de reenviar el lote.

### U22.13 · La inferencia no genera resultados

**Fuente** Manual de Usuario § 22.13 · Solución de problemas comunes

1. Confirma que elegiste la versión correcta y que el archivo contiene datos debajo de la cabecera.
2. Revisa **Historial de uso** por si la operación terminó. Si no aparece, prueba una muestra pequeña y registra el mensaje que devuelve la pantalla.

### U22.14 · No puedo descargar un archivo Excel o CSV

**Fuente** Manual de Usuario § 22.14 · Solución de problemas comunes

1. Comprueba la carpeta de descargas y los permisos del navegador. Si la vista previa está vacía, revisa **Historial de uso → Ver resultados**.
2. Prueba el otro formato. Si la aplicación avisa de que falta el detalle, conserva el nombre del modelo, la versión y la hora para solicitar ayuda.

### U22.15 · El navegador bloquea la generación del PDF

**Fuente** Manual de Usuario § 22.15 · Solución de problemas comunes

1. Permite ventanas emergentes para la dirección de D-Science en el aviso del navegador.
2. Vuelve a pulsar **Exportar reporte** y elige PDF. Si el diálogo queda detrás de la ventana principal, selecciónalo y confirma **Guardar como PDF**.

### U22.16 · El historial está vacío o incompleto

**Fuente** Manual de Usuario § 22.16 · Solución de problemas comunes

1. Para entrenamientos guardados usa **Administración → Historial de modelos → Limpiar filtros**. Para inferencias usa **Inferencia → Historial de uso** y borra el texto de búsqueda.
2. Confirma la cuenta y la fecha. El panel de uso muestra hasta 50 ejecuciones recientes. Si el registro sigue ausente, informa de la versión y hora.

### U22.17 · El asistente no muestra modelos disponibles

**Fuente** Manual de Usuario § 22.17 · Solución de problemas comunes

1. Comprueba tu conexión y vuelve a abrir **Asistente → Modelo**. Guarda el texto del chat invitado antes de recargar.
2. Si la lista continúa vacía o ninguna opción responde, indica al administrador si el resto de D-Science funciona y a qué hora ocurrió el fallo.

### U22.18 · La plataforma presenta errores de conexión

**Fuente** Manual de Usuario § 22.18 · Solución de problemas comunes

1. Comprueba la dirección y tu acceso a la red institucional. Conserva el trabajo visible antes de recargar.
2. Vuelve a abrir el catálogo una vez comprobada la conexión. Si persiste, informa de la pantalla, hora, operación y texto del error. Oculta contraseñas, correos y datos privados al enviar capturas.

### U22.19 · El archivo pertenece a otro modelo

**Fuente** Manual de Usuario § 22.19 · Solución de problemas comunes

Selecciona el modelo y la versión usados para definir el archivo de entrada. Si la tabla corresponde a otra tarea, elige el modelo adecuado o consigue las columnas que faltan. Cambiar nombres sin verificar el significado y las unidades puede producir resultados incorrectos.

## U23 · Glosario de términos de D-Science

### U23.01 · Términos sobre archivos y conjuntos de datos

**Fuente** Manual de Usuario § 23.1 · Glosario de términos de D-Science

**Dataset o conjunto de datos** es una tabla de observaciones. Cada **registro** es una fila. Cada **variable** es una columna. La **cabecera** contiene los nombres de las variables.

**CSV** es un archivo de texto con valores separados por delimitadores. **XLSX** es un libro de Excel. **Ingesta** es la incorporación de una tabla a D-Science. **Raw Data** es el listado de originales ingresados.

### U23.02 · Términos de preprocesamiento

**Fuente** Manual de Usuario § 23.2 · Glosario de términos de D-Science

Una **característica**, **Feature** o **X** es una entrada del modelo. El **objetivo**, **Target** o **Y** es el dato conocido que se quiere aprender a estimar. **Codificar** una categoría consiste en representarla con un código. Una **versión procesada** conserva la selección de variables para una tarea.

### U23.03 · Términos de algoritmos y entrenamiento

**Fuente** Manual de Usuario § 23.3 · Glosario de términos de D-Science

Un **algoritmo** es el procedimiento de aprendizaje. Un **modelo** es el resultado de aplicarlo a los datos. Un **hiperparámetro** es una opción definida antes del entrenamiento, como la cantidad de árboles. **Split Train/Test** reparte ejemplos entre aprendizaje y evaluación.

La **regresión** estima cantidades. La **clasificación** asigna categorías. Un **cluster** es un grupo de observaciones similares. **PCA** resume varias variables en los dos ejes del mapa de agrupamiento.

### U23.04 · Términos de evaluación de modelos

**Fuente** Manual de Usuario § 23.4 · Glosario de términos de D-Science

**MAE** es el error absoluto medio. **MSE** es el error cuadrático medio. **R²** compara el ajuste con una referencia basada en la media. **Accuracy** es la proporción de aciertos. **Recall** mide la detección de casos reales de una clase. **F1** combina precisión y Recall. **Silhouette** resume la separación de los grupos.

### U23.05 · Términos de versiones, inferencia e historial

**Fuente** Manual de Usuario § 23.5 · Glosario de términos de D-Science

El **Run ID** identifica una ejecución registrada de guardado. La **versión del modelo** identifica el modelo concreto que puedes aplicar. Una **inferencia** genera resultados para nuevos registros. La **vista previa** es una muestra. El **detalle histórico** reúne las filas almacenadas para esa ejecución.
