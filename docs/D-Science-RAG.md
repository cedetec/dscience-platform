# D-Science | Base de conocimiento de uso y soporte

Esta edición reúne el Manual de Usuario y el Manual Técnico de D-Science. La referencia técnica es la revisión `7bd9c5f` de `dscience-platform`. Las cuentas, modelos y datos de las prácticas son ejemplos. La dirección del sitio, los permisos de cada cuenta y los modelos disponibles dependen de la instalación.

Cada encabezado de nivel 3 delimita una consulta independiente. Los identificadores U corresponden al Manual de Usuario, T al Manual Técnico y R a respuestas que combinan ambos. El campo **Público** distingue las consultas de uso de las de operación. La información técnica describe la implementación revisada y requiere autorización para intervenir en una instalación.

## Respuestas rápidas para consultas que abarcan varias pantallas

### R01 · ¿Por dónde empiezo si solo quiero obtener resultados de un archivo?

**Público** Usuarios de D-Science  
**Fuente** Usuario 1, 9 y 14–17 · Técnico 14

Si ya existe un modelo adecuado, entra en **Inferencia → Todos los Modelos**. Para usar una versión guardada basta una cuenta de usuario.

1. Decide qué salida necesitas. **Predicción** estima una cantidad, **Clasificación** elige una categoría conocida y **Clustering** asigna un grupo.
2. Comprueba el nombre y la versión. Pulsa **Iniciar Inferencia** y selecciona un CSV separado por comas o un XLSX con las columnas de entrada del modelo.
3. Ejecuta la tarea y comprueba varias filas. Busca `Valor_Predicho` para cantidades, `Predicción` para clases o `ID_Grupo` junto al nombre del grupo para segmentación.

Si falta el modelo, pide a un investigador o administrador que prepare los datos, entrene y guarde una versión.

### R02 · ¿Por qué mi CSV se cargó bien pero ahora da valores extraños o iguales?

**Público** Usuarios de D-Science  
**Fuente** Usuario 5 y 22 · Técnico 8 y 14

**Ingresar Docs** puede reconocer un CSV separado por punto y coma que **Inferencia** interpreta como una sola columna. Además, la inferencia puede completar entradas ausentes con ceros, ignorar columnas adicionales y convertir categorías desconocidas a cero. Obtener un resultado no garantiza que el archivo coincida con el modelo.

1. Confirma la versión y pide la lista de entradas usada al entrenarla.
2. Compara encabezados, espacios, unidades y categorías con los ejemplos originales. Excluye la columna que se intenta predecir.
3. Prueba unas filas conocidas en XLSX o CSV separado por comas. Verifica las columnas y las salidas antes de procesar el lote completo.

### R03 · Terminé de entrenar y no encuentro mi modelo en el catálogo. ¿Se perdió?

**Público** Usuarios de D-Science  
**Fuente** Usuario 13, 14 y 22 · Técnico 9 y 13

El monitor muestra el resultado del entrenamiento. Para reutilizarlo en **Inferencia** hace falta guardar una versión.

1. Si el monitor sigue abierto, revisa si ya guardaste el modelo antes de repetir la acción. Usa **Guardar Modelo** o **Guardar Config**, según la tarea.
2. En **Administración → Historial Modelos**, limpia los filtros y busca el nombre o el Run ID. `RUNNING` indica una operación pendiente, `FAILED` un fallo y `SUCCESS` un guardado correcto.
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

- **Administración → Historial Modelos** reúne solicitudes de guardado. Busca por nombre o Run ID para comprobar estado, parámetros y métricas. Requiere permisos de investigador o administrador.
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

Comprueba la versión y el conjunto de prueba en **Historial Modelos**. En la matriz de confusión, las filas representan clases reales y las columnas representan predicciones. Revisa los errores fuera de la diagonal, especialmente en las clases con pocos ejemplos.

### R08 · ¿Qué hago si el clasificador termina pero falla al guardar?

**Público** Usuarios de D-Science  
**Fuente** Usuario 11 y 22.10 · Técnico 11.1

1. Abre **Administración → Historial Modelos** y comprueba el estado y el mensaje del intento.
2. Si usaste KNN, compara los vecinos con los ejemplos destinados al entrenamiento. Con 60 filas y un reparto de 80 % hay 48 ejemplos de entrenamiento. Pedir 80 vecinos supera esa cantidad.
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

## U01 · Introducción a D-Science

### U01.01 · ¿Qué es D-Science y para qué sirve?

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.1 · Introducción a D-Science

D-Science es una plataforma web para analizar tablas de datos. Puedes preparar ejemplos conocidos, entrenar un modelo y aplicar una versión guardada a registros nuevos. Si ya existe un modelo adecuado, puedes empezar directamente en **Inferencia**.

### U01.02 · ¿Qué tareas puedes realizar en D-Science?

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.2 · Introducción a D-Science

Usa **Predicción** para estimar una cantidad, como las ventas de una tienda. Usa **Clasificación** para elegir entre categorías conocidas, como dos tipos de envío. Usa **Clustering** para descubrir grupos de registros parecidos sin asignarles categorías de antemano.

### U01.03 · Requisitos para acceder a D-Science

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.3 · Introducción a D-Science

Consigue la dirección de la plataforma y una cuenta de tu organización. Utiliza un navegador actualizado con conexión a la red de la institución si corresponde. Para guardar reportes, permite las descargas. Para generar un PDF, necesitas acceso a la impresión del navegador.

### U01.04 · Diferencias entre administrador, investigador y usuario

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.4 · Introducción a D-Science

El **usuario** aplica modelos ya guardados. El **investigador** también prepara datos y entrena modelos. El **administrador** dispone además de la gestión de cuentas. El chat admite consultas temporales sin iniciar sesión.

### U01.05 · Funciones disponibles según el perfil de acceso

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.5 · Introducción a D-Science

Con cualquier cuenta puedes entrar a **Inferencia** y consultar tu historial. Investigadores y administradores disponen de **Administración** para trabajar con archivos y modelos. Solo el administrador ve **Usuarios** y puede consultar el historial de inferencias de otras cuentas.

### U01.06 · Flujo desde la carga hasta la inferencia

**Público** Consulta general  
**Fuente** Manual de Usuario § 1.6 · Introducción a D-Science

1. En **Administración**, carga una tabla en **Ingresar Docs** y prepara una versión en **Pre-Procesamiento**.
2. Entra a la tarea elegida, entrena, revisa los resultados y guarda una versión del modelo.
3. En **Inferencia**, abre la versión, carga registros nuevos y recupera los resultados desde **Historial de uso**.

**Referencia visual** Manual de Usuario, figura 01. Catálogo y navegación principal tras iniciar sesión.

## U02 · Acceso y navegación por la plataforma

### U02.01 · Cómo abrir la página principal de D-Science

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.1 · Acceso y navegación por la plataforma

1. Escribe en el navegador la dirección facilitada por tu organización.
2. Comprueba que aparece D-Science y localiza **Iniciar Sesión**. Si ya ves el panel de inferencia, comprueba el nombre de la cuenta antes de trabajar.

**Referencia visual** Manual de Usuario, figura 02. Acceso público a D-Science y a la documentación.

### U02.02 · Cómo iniciar sesión con correo y contraseña

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.2 · Acceso y navegación por la plataforma

1. Pulsa **Iniciar Sesión**.
2. Completa **Correo electrónico** y **Contraseña** con los datos de tu cuenta.
3. Pulsa **Iniciar sesión** una sola vez. Espera a que termine «Verificando...» y aparezca el panel de inferencia.

**Referencia visual** Manual de Usuario, figura 03. Formulario de acceso con correo y contraseña.

### U02.03 · Cómo identificar la cuenta y el perfil activos

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.3 · Acceso y navegación por la plataforma

1. Comprueba el nombre que figura en la parte superior del menú lateral.
2. Si tienes acceso a **Administración**, consulta la insignia de Administrador o Investigador. La sección **Usuarios** corresponde al administrador.
3. Si falta la etiqueta del rol en Inferencia, solicita al administrador que compruebe el correo y rol de tu cuenta.

### U02.04 · Cómo cambiar entre Inferencia y Administración

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.4 · Acceso y navegación por la plataforma

1. En la barra superior, selecciona **Inferencia** para aplicar modelos a nuevos datos.
2. Elige **Administración** para preparar tablas, entrenar o gestionar cuentas según tus permisos. Guarda los resultados pendientes antes de cambiar de pantalla.

**Referencia visual** Manual de Usuario, figura 04. Vista de Administración con el perfil Investigador.

### U02.05 · Cómo utilizar los menús laterales

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.5 · Acceso y navegación por la plataforma

1. Elige el panel desde la barra superior.
2. En **Inferencia**, selecciona **Todos los Modelos**, una tarea concreta o **Historial de uso**. En **Administración**, elige una opción como **Ingresar Docs** o **Clustering**.
3. En un móvil, pulsa **Menú de administración** para desplegar las opciones del panel de Administración. Administración puede volver a abrir la última sección seleccionada.

### U02.06 · Cómo consultar la documentación de D-Science

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.6 · Acceso y navegación por la plataforma

1. Desde la portada sin sesión, pulsa **Documentación**.
2. Utiliza el índice del visor para consultar la documentación técnica. Usa el botón Atrás del navegador para volver a la portada.

**Referencia visual** Manual de Usuario, figura 05. Visor de documentación y pestañas del índice.

### U02.07 · Cómo cerrar la sesión de D-Science

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.7 · Acceso y navegación por la plataforma

1. Guarda el modelo o descarga los resultados que necesites conservar.
2. Pulsa **Cerrar sesión** en la parte inferior del menú lateral de Inferencia o Administración.
3. Comprueba que reaparece el formulario de acceso. En un equipo compartido, recoge o elimina tus archivos descargados según las normas de tu organización.

### U02.08 · Cómo volver al panel después de un acceso no autorizado

**Público** Consulta general  
**Fuente** Manual de Usuario § 2.8 · Acceso y navegación por la plataforma

1. En la pantalla de acceso denegado, pulsa **Volver al Dashboard**.
2. Comprueba que puedes consultar el catálogo en **Inferencia**. Si tu trabajo requiere Administración, pide al administrador que revise el rol asignado a tu correo.
3. Tras un cambio de rol, cierra la sesión y vuelve a entrar para cargar los permisos actualizados.

**Referencia visual** Manual de Usuario, figura 06. Opciones disponibles cuando el acceso está restringido.

## U03 · Consulta del panel de administración

### U03.01 · Cómo acceder a Home de Administración

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.1 · Consulta del panel de administración

1. Inicia sesión con una cuenta de investigador o administrador.
2. Pulsa **Administración** y selecciona **Home** en el menú lateral, incluso si se abrió otra sección.

**Referencia visual** Manual de Usuario, figura 07. Indicadores de Home y estado general de los servicios.

### U03.02 · Cómo interpretar los indicadores de Home

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.2 · Consulta del panel de administración

Las tarjetas resumen cuentas, versiones de modelos, conjuntos de datos y estado general. Si aparece «Óptimo» pero una operación falla, consulta la fila del servicio correspondiente. Una tarjeta por sí sola no confirma que todas las funciones estén disponibles.

### U03.03 · Cómo consultar las cantidades de usuarios, modelos y archivos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.3 · Consulta del panel de administración

1. Lee **Usuarios Activos** como cantidad de cuentas registradas. No representa conexiones simultáneas.
2. Consulta **Modelos ML** para conocer el total de versiones guardadas. Un modelo con tres versiones suma tres.
3. Consulta **Data Ingestada**. Suma originales y procesados. Un original con dos preparaciones suma tres registros.

### U03.04 · Cómo revisar el estado de los servicios

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.4 · Consulta del panel de administración

1. En **Administración → Home**, busca la tabla de contenedores.
2. Pulsa **Actualizar estado de contenedores**. La tabla también se actualiza aproximadamente cada diez segundos.
3. Identifica el nombre del servicio y su estado. Si aparece detenido o la lista sigue vacía, anota la hora y la tarea que está fallando para informar al responsable.

**Referencia visual** Manual de Usuario, figura 08. Estado y consumo de CPU. Se ocultaron los puertos de la instancia.

### U03.05 · Cómo interpretar el consumo de recursos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.5 · Consulta del panel de administración

En **Home**, CPU indica el uso del procesador en el momento de la consulta. Compara varias lecturas durante la misma operación. Si el consumo se mantiene alto y el sistema deja de responder, evita enviar la misma solicitud repetidamente.

### U03.06 · Cómo consultar los usuarios que muestra Home

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 3.6 · Consulta del panel de administración

En **Últimos Usuarios** aparecen hasta cinco cuentas con su nombre, correo y rol. La lista no garantiza orden por fecha de alta. Para comprobar una cuenta concreta, el administrador puede abrir **Usuarios** y buscarla por correo.

## U04 · Administración de usuarios y permisos

### U04.01 · Cómo abrir la gestión de usuarios

**Público** Administradores  
**Fuente** Manual de Usuario § 4.1 · Administración de usuarios y permisos

1. Inicia sesión con perfil de administrador.
2. En **Administración**, pulsa **Usuarios**. Localiza el listado **Usuarios Registrados** y el formulario **Nuevo Usuario**.

### U04.02 · Cómo buscar una cuenta registrada

**Público** Administradores  
**Fuente** Manual de Usuario § 4.2 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, escribe parte del nombre o correo en **Buscar usuario...**.
2. Verifica el correo completo de la fila antes de editar. Borra la búsqueda para recuperar el listado.

**Referencia visual** Manual de Usuario, figura 09. Búsqueda por correo y acciones para editar o eliminar una cuenta.

### U04.03 · Cómo crear una cuenta de usuario

**Público** Administradores  
**Fuente** Manual de Usuario § 4.3 · Administración de usuarios y permisos

1. En **Usuarios**, confirma que el formulario diga **Nuevo Usuario**. Si estás editando otra cuenta, pulsa **Cancelar edición**.
2. Rellena **Nombre Completo**, **Correo Electrónico** y **Contraseña**. Usa una clave única y comparte el acceso por el canal autorizado de tu organización.
3. Selecciona **Rol de Acceso**, pulsa **Guardar Usuario** y busca el correo en el listado para verificar el alta.

### U04.04 · Cómo asignar el rol adecuado al crear una cuenta

**Público** Administradores  
**Fuente** Manual de Usuario § 4.4 · Administración de usuarios y permisos

1. En **Nuevo Usuario**, abre **Rol de Acceso**.
2. Selecciona **Usuario** para utilizar modelos, **Investigador** para crear modelos o **Admin** para gestionar también cuentas.
3. Pulsa **Guardar Usuario** y revisa la columna de rol del registro.

**Referencia visual** Manual de Usuario, figura 10. Selección del rol de la nueva cuenta.

### U04.05 · Cómo modificar el nombre o correo de una cuenta

**Público** Administradores  
**Fuente** Manual de Usuario § 4.5 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, busca la cuenta por correo y pulsa el lápiz **Editar usuario**.
2. Modifica los campos necesarios. Deja **Contraseña** en blanco si deseas conservarla.
3. Pulsa **Actualizar Usuario**. Si cambiaste el correo, busca la cuenta con la nueva dirección e informa a la persona de cuál debe usar al iniciar sesión.

### U04.06 · Cómo cambiar la contraseña de un usuario

**Público** Administradores  
**Fuente** Manual de Usuario § 4.6 · Administración de usuarios y permisos

1. En **Usuarios**, localiza la cuenta y pulsa **Editar usuario**.
2. Escribe la nueva clave en **Contraseña** y pulsa **Actualizar Usuario**.
3. Comunica el cambio de forma privada y solicita que la persona compruebe el acceso tras cerrar sesión.

### U04.07 · Cómo cambiar el rol de una cuenta existente

**Público** Administradores  
**Fuente** Manual de Usuario § 4.7 · Administración de usuarios y permisos

1. En **Administración → Usuarios**, pulsa **Editar usuario** en la fila adecuada.
2. Cambia **Rol de Acceso** y pulsa **Actualizar Usuario**.
3. Verifica el rol en la tabla. Pide a la persona que cierre sesión y vuelva a entrar.

**Referencia visual** Manual de Usuario, figura 11. Edición de una cuenta sin cambiar la contraseña.

### U04.08 · Cómo eliminar una cuenta y revisar sus consecuencias

**Público** Administradores  
**Fuente** Manual de Usuario § 4.8 · Administración de usuarios y permisos

1. En **Usuarios**, identifica la cuenta por su correo. Antes de continuar, revisa los documentos e inferencias que deben conservarse. La eliminación puede borrar registros asociados.
2. Pulsa **Eliminar usuario**. Lee el aviso y cancela si tienes dudas sobre la identidad o los datos afectados.
3. Confirma solo si corresponde. Comprueba el mensaje de eliminación y vuelve a buscar el correo.

### U04.09 · Cómo resolver errores de alta y edición

**Público** Administradores  
**Fuente** Manual de Usuario § 4.9 · Administración de usuarios y permisos

Si el registro falla, comprueba formato del correo, rol y campos obligatorios. Busca el correo para descartar un duplicado. Si la cuenta ya existe, usa **Editar usuario**. Si el error persiste, registra el mensaje y la hora sin incluir la contraseña.

## U05 · Preparación de archivos para D-Science

### U05.01 · Qué formatos admite cada funcionalidad

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.1 · Preparación de archivos para D-Science

Para cargar tablas en **Ingresar Docs** y ejecutar inferencias, usa CSV o Excel de tipo XLSX. La zona de carga también permite seleccionar textos, imágenes y PDF para algunas vistas previas. Esos formatos no generan tablas de entrenamiento. Convierte libros XLS antiguos a XLSX.

### U05.02 · Cómo preparar un archivo CSV

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.2 · Preparación de archivos para D-Science

1. Escribe nombres de columna distintos en la primera fila y un registro por fila a continuación.
2. Exporta como CSV en UTF-8. Usa coma entre campos y punto decimal en los ejemplos. Encierra entre comillas los textos que contengan comas.
3. Abre el archivo y comprueba que los encabezados están separados. Para inferir, evita el punto y coma aun si fue reconocido al cargar el original.

### U05.03 · Cómo preparar un archivo Excel

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.3 · Preparación de archivos para D-Science

1. Pon la tabla en la primera hoja, empezando en la celda A1. Elimina títulos adicionales, celdas combinadas y filas de totales.
2. Comprueba que las fechas, números y categorías tengan un formato uniforme. Sustituye fórmulas por sus valores en una copia de trabajo.
3. Guarda como **Libro de Excel (.xlsx)**. Si la vista previa de Ingresar Docs no está disponible, revisa la primera hoja directamente en Excel.

### U05.04 · Cómo organizar encabezados, columnas y registros

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.4 · Preparación de archivos para D-Science

Asigna un solo significado a cada columna. Por ejemplo, **peso_kg** contiene kilogramos para todas las filas. Evita espacios al final del encabezado, nombres repetidos y unidades mezcladas. Guarda una copia de la cabecera que utilizarás para nuevos datos.

**Referencia visual** Manual de Usuario, figura 12. Primeras filas de envios.csv en una hoja de cálculo.

### U05.05 · Cómo identificar variables numéricas y categóricas

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.5 · Preparación de archivos para D-Science

Una variable numérica representa una cantidad, como la distancia en kilómetros. Una categoría identifica un grupo, como un tipo de envío. Un código postal puede contener solo cifras y seguir siendo una categoría. Excluye identificadores únicos que solo distinguen filas.

### U05.06 · Cómo identificar la variable objetivo

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.6 · Preparación de archivos para D-Science

Formula la pregunta que debe responder el modelo. Si quieres estimar ventas, la columna de ventas históricas es el objetivo. Si quieres reconocer clases de envío, la clase conocida es el objetivo. En agrupamiento no se indica objetivo.

### U05.07 · Cómo revisar valores vacíos e inconsistencias

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.7 · Preparación de archivos para D-Science

1. Filtra cada columna para localizar vacíos, espacios sobrantes y valores imposibles.
2. Unifica categorías equivalentes, por ejemplo «Norte» y «norte». Verifica unidades y elimina duplicados accidentales.
3. Documenta el tratamiento de los vacíos antes de subir el archivo. Un valor ausente que se convierte en cero puede cambiar la interpretación del resultado.

### U05.08 · Límites de tamaño por pantalla

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.8 · Preparación de archivos para D-Science

**Ingresar Docs** valida hasta 1 000 MB por archivo. **Predicción Numérica** acepta hasta 20 MB y **Clustering** aplica un límite de 25 MB para inferencia. **Clasificación** no muestra un máximo equivalente. El servidor puede imponer límites menores. Si una carga falla, prueba una muestra pequeña con los mismos encabezados.

### U05.09 · Ejemplos de tablas para cada tarea

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 5.9 · Preparación de archivos para D-Science

En la carpeta **ejemplos**, usa `camas.csv` para estimar ocupación, `envios.csv` para predecir una clase y `tiendas.csv` para formar grupos. Cada archivo de entrenamiento tiene 60 filas. Reserva `camas_nuevas.csv`, `envios_nuevos.csv` y `tiendas_nuevas.csv` para aplicar los modelos ya guardados.

## U06 · Carga de datos desde Ingresar Docs

### U06.01 · Cómo acceder a Ingresar Docs

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.1 · Carga de datos desde Ingresar Docs

1. Entra con perfil de investigador o administrador.
2. Selecciona **Administración → Ingresar Docs**. La pantalla **Ingesta de Datos** muestra la cola y una zona de vista previa.

### U06.02 · Cómo seleccionar archivos desde el computador

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.2 · Carga de datos desde Ingresar Docs

1. En **Ingresar Docs**, pulsa la zona **Arrastra tus archivos aquí**.
2. Elige un CSV o XLSX y confirma en el selector del sistema. Verifica que el nombre aparece en la cola.

### U06.03 · Cómo cargar archivos arrastrándolos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.3 · Carga de datos desde Ingresar Docs

1. Abre **Ingresar Docs** y la carpeta del equipo donde está la tabla.
2. Arrastra el archivo sobre la zona de carga y suéltalo. Comprueba que aparece en la lista antes de iniciar la ingesta.

### U06.04 · Cómo preparar una carga de varios archivos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.4 · Carga de datos desde Ingresar Docs

1. En **Ingresar Docs**, elige varios archivos en el selector o arrástralos juntos.
2. Revisa los nombres y tamaños de la cola. Dos archivos con el mismo nombre y tamaño aparecen una sola vez. Para aislar un problema de formato, envía primero un archivo pequeño por separado.

**Referencia visual** Manual de Usuario, figura 13. Dos archivos en la cola y vista previa del primero.

### U06.05 · Cómo revisar la vista previa de un archivo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.5 · Carga de datos desde Ingresar Docs

1. Pulsa el nombre de un CSV de la cola de **Ingresar Docs**.
2. Comprueba los encabezados y algunas filas. Si todo el contenido aparece bajo una sola columna, revisa el separador. Si el formato carece de vista previa, abre la tabla en el equipo.

### U06.06 · Cómo quitar un archivo de la cola

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.6 · Carga de datos desde Ingresar Docs

1. En **Ingresar Docs**, localiza la fila del archivo antes de enviar.
2. Pulsa la cruz de esa fila. Verifica que los demás archivos sigan en la cola. Quitar una selección local no elimina datos ya almacenados.

### U06.07 · Cómo iniciar la ingesta de datos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.7 · Carga de datos desde Ingresar Docs

1. En **Administración → Ingresar Docs**, verifica que solo estén en cola los archivos que quieres subir.
2. Pulsa **Iniciar Ingesta** una vez. Mantén abierta la pantalla mientras indique «Ingestando...».
3. Espera el aviso **Operación Exitosa** o **Error**. La permanencia de un archivo en la cola no indica que debas enviarlo de nuevo.

**Referencia visual** Manual de Usuario, figura 14. Carga en curso con el botón de envío desactivado.

### U06.08 · Cómo comprobar que la carga terminó correctamente

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.8 · Carga de datos desde Ingresar Docs

1. Después de **Operación Exitosa**, abre **Administración → Gestión de Archivos**.
2. Elige **Raw Data**, pulsa **Refrescar** y busca cada nombre enviado.
3. Abre **Pre-Procesamiento** y confirma que el archivo aparece en **Documento Origen** y que sus columnas son correctas.

**Referencia visual** Manual de Usuario, figura 15. Confirmación de la ingesta de ambos archivos.

### U06.09 · Cómo resolver errores de formato o lectura

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 6.9 · Carga de datos desde Ingresar Docs

1. En **Ingresar Docs**, anota el archivo y el mensaje. Revisa **Gestión de Archivos → Raw Data** para saber si algún archivo del lote ya se guardó.
2. Abre el archivo que falta. Conserva una tabla con encabezados y guárdala con extensión minúscula .csv o .xlsx. Cambiar solo la extensión de una imagen o PDF no convierte su contenido.
3. Quita los archivos ya cargados de la cola y vuelve a enviar únicamente la tabla corregida.

**Referencia visual** Manual de Usuario, figura 16. Error al intentar ingresar un archivo de texto sin formato de tabla.

## U07 · Preprocesamiento de conjuntos de datos

### U07.01 · ¿Para qué sirve el Pre-Procesamiento?

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.1 · Preprocesamiento de conjuntos de datos

En **Administración → Pre-Procesamiento** eliges las columnas que usará el modelo y preparas una tabla para una tarea concreta. El resultado se guarda con un nombre propio. Puedes conservar el documento original y generar varias preparaciones para compararlas.

### U07.02 · Cómo seleccionar el documento de origen

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.2 · Preprocesamiento de conjuntos de datos

1. Abre **Pre-Procesamiento** y despliega **Documento Origen**.
2. Selecciona el archivo por su nombre y espera a que termine «Analizando estructura...».
3. Comprueba que reconoces las columnas de la tabla. Cambiar de documento restablece la selección, el objetivo y el nombre de versión.

### U07.03 · Cómo elegir agrupamiento, clasificación o predicción

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.3 · Preprocesamiento de conjuntos de datos

1. En **Modelo a Entrenar**, elige **Agrupamiento** para encontrar grupos, **Clasificación** para reconocer categorías o **Predicción** para estimar cantidades.
2. Comprueba si aparece la columna **Objetivo**. Se utiliza en las dos tareas supervisadas.

### U07.04 · Cómo seleccionar las variables de entrada

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.4 · Preprocesamiento de conjuntos de datos

1. En la tabla de **Pre-Procesamiento**, revisa la columna **Usar**. Todas las variables aparecen seleccionadas inicialmente.
2. Mantén las que conocerás cuando quieras aplicar el modelo. La pantalla exige al menos dos columnas seleccionadas en total, incluido el objetivo si lo hay.

### U07.05 · Cómo excluir columnas innecesarias

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.5 · Preprocesamiento de conjuntos de datos

1. En **Pre-Procesamiento**, desmarca **Usar** para identificadores únicos, datos privados sin utilidad y campos que revelen la respuesta.
2. Confirma que conservas las variables necesarias. Por ejemplo, para calcular ocupación a partir de capacidad, excluye un porcentaje que ya esté calculado con la ocupación real.

**Referencia visual** Manual de Usuario, figura 17. Selección de variables con una columna excluida.

### U07.06 · Cómo definir la columna objetivo de clasificación o predicción

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.6 · Preprocesamiento de conjuntos de datos

1. En **Pre-Procesamiento**, elige **Clasificación** o **Predicción**.
2. Pulsa el círculo de **Objetivo** en la fila de la respuesta conocida. Verifica que se muestra **TARGET** y que la fila permanece marcada en **Usar**.
3. Si te equivocas, selecciona la fila correcta. En **Agrupamiento** trabaja sin objetivo.

**Referencia visual** Manual de Usuario, figura 18. La columna clase se usará como objetivo de clasificación.

### U07.07 · Cómo nombrar una versión procesada

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.7 · Preprocesamiento de conjuntos de datos

En **Nombre de Versión**, escribe un nombre que identifique tema, tarea y variante, por ejemplo **Envios-clase-v1**. Utiliza otro nombre al cambiar variables. Esta versión identifica los datos preparados, independientemente de la versión del modelo entrenado.

### U07.08 · Cómo ejecutar el preprocesamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.8 · Preprocesamiento de conjuntos de datos

1. En **Pre-Procesamiento**, comprueba documento, tarea, nombre, variables y objetivo.
2. Pulsa **Ejecutar Procesamiento**. Espera a que desaparezca «Procesando...» antes de enviar otra solicitud.

### U07.09 · Cómo verificar el resultado del preprocesamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.9 · Preprocesamiento de conjuntos de datos

1. Busca **Proceso Terminado** y anota el identificador, las filas y las columnas.
2. En **Gestión de Archivos → Procesados**, pulsa **Refrescar** y busca la versión. La cantidad de columnas de entrada excluye el objetivo separado.

**Referencia visual** Manual de Usuario, figura 19. Preparación de Camas-v1 finalizada con 60 filas y dos entradas.

### U07.10 · Cómo crear varias preparaciones del mismo archivo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.10 · Preprocesamiento de conjuntos de datos

1. En **Pre-Procesamiento**, vuelve a elegir el original y revisa la tarea.
2. Modifica la selección, asigna un nombre distinto y pulsa **Ejecutar Procesamiento**. Busca ambos nombres en **Procesados**.

### U07.11 · Qué transformaciones realiza D-Science

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 7.11 · Preprocesamiento de conjuntos de datos

La preparación sustituye categorías por códigos, separa el objetivo y puede rellenar vacíos numéricos con cero. Un texto vacío puede convertirse en una categoría. Conserva el original para interpretar los códigos y verifica los valores ausentes antes de entrenar.

## U08 · Gestión de archivos originales y procesados

### U08.01 · Cómo abrir Gestión de Archivos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.1 · Gestión de archivos originales y procesados

1. Entra a **Administración** con perfil de investigador o administrador.
2. Pulsa **Gestión de Archivos** y espera a que termine la sincronización.

### U08.02 · Cómo distinguir originales y procesados

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.2 · Gestión de archivos originales y procesados

**Raw Data** contiene los documentos ingresados. **Procesados** contiene las versiones preparadas para entrenamiento. Un original permanece en Raw Data aunque ya tenga versiones procesadas. Busca el nombre de archivo en la primera lista y el nombre de versión en la segunda.

### U08.03 · Cómo buscar y actualizar los archivos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.3 · Gestión de archivos originales y procesados

1. Selecciona **Raw Data** o **Procesados** en **Gestión de Archivos**.
2. Pulsa **Refrescar** y escribe una parte del nombre en **Buscar...**. Borra el texto si necesitas ver la lista completa.

**Referencia visual** Manual de Usuario, figura 20. Búsqueda de un documento en Raw Data.

### U08.04 · Cómo consultar los detalles de un conjunto de datos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.4 · Gestión de archivos originales y procesados

1. En **Gestión de Archivos**, selecciona una fila por su nombre.
2. Revisa el nombre, tamaño y tipo de tarea cuando figure. La acción disponible cambia entre **Ir a Preprocesamiento** para originales e **Ir a Entrenamiento** para procesados.

### U08.05 · Cómo descargar los datos de un original

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.5 · Gestión de archivos originales y procesados

1. En **Raw Data**, localiza el archivo y pulsa el icono **Descargar** de la fila.
2. Abre el CSV en tu equipo. Comprueba la cabecera y las filas. La descarga reconstruye la tabla, por lo que el formato, las fórmulas y las demás hojas de un Excel deben conservarse en el archivo de origen.

### U08.06 · Cómo descargar un conjunto procesado

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.6 · Gestión de archivos originales y procesados

1. En **Gestión de Archivos → Procesados**, selecciona la versión por nombre y tarea.
2. Pulsa **Descargar** en el panel de acciones. Abre el CSV y comprueba que corresponde a las variables preparadas. Las categorías pueden aparecer como códigos.

### U08.07 · Cómo abrir el entrenamiento desde un archivo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.7 · Gestión de archivos originales y procesados

1. En **Gestión de Archivos → Procesados**, elige la fila y pulsa **Ir a Entrenamiento**.
2. Comprueba que se abre la tarea correcta. En **Dataset**, selecciona expresamente la versión deseada si aparece otra resaltada.
3. Si elegiste un original, usa **Ir a Preprocesamiento** y selecciona el archivo en **Documento Origen**.

**Referencia visual** Manual de Usuario, figura 21. Acciones disponibles al seleccionar una versión procesada.

### U08.08 · Cómo eliminar un archivo original o procesado

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.8 · Gestión de archivos originales y procesados

1. En **Gestión de Archivos**, comprueba si estás en **Raw Data** o **Procesados**. Busca el nombre exacto y verifica que tienes autorización para eliminarlo.
2. Pulsa **Eliminar** en la fila y revisa el aviso. Cancela si la selección no coincide.
3. Confirma la eliminación y pulsa **Refrescar**. Si sigue visible o aparece un error, informa al administrador antes de repetir.

### U08.09 · Qué revisar antes de eliminar un conjunto de datos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 8.9 · Gestión de archivos originales y procesados

Eliminar un original puede retirar del catálogo sus versiones procesadas. Consulta **Historial Modelos** para identificar trabajos relacionados y conserva una copia autorizada del original. Si solo quieres descartar una preparación, selecciona esa versión en **Procesados**. La pantalla no ofrece una papelera para restaurar lo eliminado.

**Referencia visual** Manual de Usuario, figura 22. Aviso de eliminación permanente. Cancelar conserva el archivo.

## U09 · Selección del tipo de modelo y entrenamiento

### U09.01 · Cuándo elegir predicción numérica

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.1 · Selección del tipo de modelo y entrenamiento

Selecciona **Predicción** cuando la respuesta sea una cantidad medible, como el número de camas ocupadas. Necesitas una tabla histórica con la respuesta conocida. El valor estimado puede incluir decimales aunque los ejemplos sean enteros.

### U09.02 · Cuándo elegir clasificación

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.2 · Selección del tipo de modelo y entrenamiento

Elige **Clasificación** para asignar una categoría conocida a cada registro. Por ejemplo, si 0 significa envío estándar y 1 envío especial, utiliza clasificación aunque las etiquetas sean números.

### U09.03 · Cuándo elegir clustering

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.3 · Selección del tipo de modelo y entrenamiento

Usa **Agrupamiento** al preparar la tabla y **Clustering** al entrenar para descubrir grupos sin etiquetas previas. Por ejemplo, agrupa tiendas por visitas y compras. No incluyas una columna con el número de grupo que esperas encontrar.

### U09.04 · Cómo seleccionar un conjunto compatible

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.4 · Selección del tipo de modelo y entrenamiento

1. En **Administración**, abre la tarea deseada y revisa **Dataset**.
2. Elige el nombre de la preparación, no el del original. Comprueba la columna objetivo en clasificación o predicción. Para clustering utiliza al menos dos variables de entrada.
3. Si el nombre no aparece, comprueba en **Gestión de Archivos → Procesados** con qué tarea se preparó.

### U09.05 · Qué son los parámetros de entrenamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.5 · Selección del tipo de modelo y entrenamiento

Los parámetros permiten ajustar cómo aprende cada algoritmo. Por ejemplo, puedes indicar cuántos árboles usar o cuántos grupos buscar. Empieza con los valores propuestos, anótalos y cambia solo uno por comparación. Mantén las mismas variables si quieres comparar algoritmos.

**Referencia visual** Manual de Usuario, figura 23. Predicción numérica con Random Forest Regressor.

### U09.06 · Cómo configurar la proporción de entrenamiento y prueba

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.6 · Selección del tipo de modelo y entrenamiento

1. En **Administración → Predicción** o **Clasificación**, busca **Split Train/Test**.
2. Ajusta el porcentaje de entrenamiento. Con el 80 % de 60 registros se usan 48 para aprender y 12 para evaluar.
3. En clasificación, verifica que cada categoría tenga ejemplos suficientes para ambas partes. El agrupamiento no requiere esta división.

**Referencia visual** Manual de Usuario, figura 24. Reparto de datos con el 80 % reservado para entrenamiento.

### U09.07 · Cómo interpretar el Monitor de Entrenamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.7 · Selección del tipo de modelo y entrenamiento

1. En la pantalla de la tarea, pulsa **Iniciar Entrenamiento**.
2. Observa el estado, el indicador de progreso y los mensajes. Los pasos del gráfico son una representación visual. No los uses como mediciones independientes de precisión.
3. Espera a que aparezcan las métricas finales. Si deseas conservar el resultado, guárdalo antes de salir o iniciar otra ejecución.

### U09.08 · Cómo reconocer un entrenamiento exitoso o fallido

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 9.8 · Selección del tipo de modelo y entrenamiento

1. Busca las métricas finales y la opción de guardado. En clustering puede aparecer **Guardar Config**.
2. Si aparece un error, anota el mensaje y revisa datos y parámetros. No interpretes una barra de progreso detenida como resultado válido.
3. Para comprobar que la versión quedó registrada, abre **Historial Modelos** después de confirmar el guardado. Un entrenamiento que solo viste en el monitor puede no estar en el historial.

**Referencia visual** Manual de Usuario, figura 25. Entrenamiento finalizado y opción para guardar el modelo.

## U10 · Entrenamiento de modelos de predicción numérica

### U10.01 · Cómo acceder a Predicción para entrenar

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.1 · Entrenamiento de modelos de predicción numérica

1. Con perfil de investigador o administrador, abre **Administración → Predicción**.
2. Confirma que ves los paneles **Dataset**, **Configuración** y **Monitor de Entrenamiento**. Si ves **Archivo de Entrada**, estás aplicando un modelo en Inferencia.

### U10.02 · Cómo elegir los datos y la columna objetivo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.2 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona una versión procesada para predicción numérica.
2. Revisa **Columna Objetivo (Y)**. Si la lista solo muestra una columna, es la respuesta que se separó al preparar el archivo. Para cambiarla, crea otra preparación.

### U10.03 · Cómo entrenar una regresión lineal

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.3 · Entrenamiento de modelos de predicción numérica

1. En **Administración → Predicción**, selecciona los datos y confirma Y.
2. En **Algoritmo**, elige **Regresión Lineal**. Ajusta **Split Train/Test** y pulsa **Iniciar Entrenamiento**.
3. Registra el MAE final como referencia para comparar otros modelos sobre los mismos datos.

### U10.04 · Cómo entrenar una regresión Ridge

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.4 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona la versión procesada y el objetivo numérico.
2. Elige **Ridge Regression**. En **Fuerza Regularización (Alpha)** usa, por ejemplo, 1 para una primera prueba.
3. Selecciona la proporción de entrenamiento e inicia el ajuste. Compara el MAE con otra configuración del mismo conjunto.

### U10.05 · Cómo entrenar Random Forest Regressor

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.5 · Entrenamiento de modelos de predicción numérica

1. En **Predicción**, selecciona los datos y confirma la columna Y.
2. Elige **Random Forest Regressor** y establece **N° Árboles (Estimators)**, por ejemplo 100.
3. Pulsa **Iniciar Entrenamiento** y espera las métricas. Aumentar los árboles puede alargar el proceso.

**Referencia visual** Manual de Usuario, figura 26. Regresión Ridge con Alpha igual a 1.

### U10.06 · Cómo ajustar Alpha y la cantidad de árboles

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.6 · Entrenamiento de modelos de predicción numérica

En **Predicción**, selecciona Ridge para ajustar **Alpha** o Random Forest para ajustar **N° Árboles**. Alpha aumenta la penalización de coeficientes grandes. La cantidad de árboles indica cuántos estimadores combina el bosque. Usa números positivos y compara el error final, manteniendo los mismos datos y reparto.

### U10.07 · Cómo iniciar y supervisar una predicción en entrenamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.7 · Entrenamiento de modelos de predicción numérica

1. En **Administración → Predicción**, revisa el conjunto, objetivo, algoritmo y reparto.
2. Pulsa **Iniciar Entrenamiento**. Espera el mensaje de finalización y los resultados.
3. Guarda la versión antes de pulsar **Nuevo Entrenamiento**, que vuelve a ejecutar el ajuste. Para modificar campos bloqueados, sal de Predicción y vuelve a entrar después de guardar.

### U10.08 · Cómo interpretar MAE, MSE y R²

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.8 · Entrenamiento de modelos de predicción numérica

El **MAE** expresa el error absoluto medio en las unidades de la respuesta. Si el objetivo son camas y el MAE vale 3, el error absoluto promedio es de tres camas. El **MSE** da más peso a errores grandes. Para una misma prueba suelen preferirse errores menores. **R²** próximo a 1 indica mejor ajuste. Un valor negativo puede indicar un resultado peor que usar el promedio.

### U10.09 · Cómo leer el gráfico Real vs Predicción

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.9 · Entrenamiento de modelos de predicción numérica

En los resultados de **Predicción**, compara el valor observado con el estimado para cada punto. Un par 40 y 42 representa una sobreestimación de dos unidades. Busca diferencias sistemáticas en valores altos o bajos. El gráfico muestra como máximo 200 pares de prueba.

**Referencia visual** Manual de Usuario, figura 27. Errores finales y comparación de valores reales y predichos.

### U10.10 · Cómo guardar un modelo de predicción

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 10.10 · Entrenamiento de modelos de predicción numérica

1. En el resultado final de **Predicción**, pulsa **Guardar Modelo**.
2. Elige **Nuevo** y escribe un nombre distinto, o **Existente** para añadir una versión a un modelo compatible.
3. Pulsa **Confirmar**. Comprueba el nombre y la versión en **Inferencia → Predicción Numérica**.

## U11 · Entrenamiento de modelos de clasificación

### U11.01 · Cómo acceder a Clasificación para entrenar

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.1 · Entrenamiento de modelos de clasificación

1. Entra como investigador o administrador y abre **Administración → Clasificación**.
2. Comprueba que aparece **Monitor de Entrenamiento**. La opción Clasificación del panel Inferencia utiliza clasificadores ya guardados.

### U11.02 · Cómo seleccionar datos y categoría objetivo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.2 · Entrenamiento de modelos de clasificación

1. En **Administración → Clasificación**, elige un conjunto preparado para clasificación.
2. Comprueba **Columna Objetivo (Target)** y confirma que contiene las clases conocidas. Si la categoría es incorrecta, crea otra versión en **Pre-Procesamiento**.
3. Revisa que las clases tengan suficientes ejemplos. Una categoría con un único registro puede impedir guardar la versión.

### U11.03 · Cómo entrenar una regresión logística

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.3 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, elige los datos y selecciona **Regresión Logística**.
2. Para una prueba inicial, usa 1 000 iteraciones máximas y C igual a 1. Define **Split Train/Test** y pulsa **Iniciar Entrenamiento**.
3. Revisa la exactitud y el F1 final, especialmente si las clases tienen tamaños diferentes.

### U11.04 · Cómo entrenar un clasificador Random Forest

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.4 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, elige la preparación y **Random Forest (Ensamble)**.
2. Indica los árboles, por ejemplo 100. Deja la profundidad vacía para trabajar sin límite o escribe un entero positivo para acotarla.
3. Pulsa **Iniciar Entrenamiento**. Consulta **Importancia Variables** si está disponible para ver qué entradas tuvieron más peso.

**Referencia visual** Manual de Usuario, figura 28. Clasificación con Random Forest y profundidad sin límite.

### U11.05 · Cómo entrenar una máquina de vectores de soporte

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.5 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, selecciona los datos y el algoritmo **Support Vector Machine**.
2. Configura **Regularización (C)** con un valor positivo. Prueba primero **Lineal** en **Kernel**. También puedes comparar **RBF (Radial)** y **Polinómico**.
3. Elige el reparto, inicia el entrenamiento y anota el resultado de cada variante.

### U11.06 · Cómo entrenar K-Nearest Neighbors

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.6 · Entrenamiento de modelos de clasificación

1. En **Clasificación**, selecciona el conjunto y **K-Nearest Neighbors**.
2. En **N° Vecinos (K)** introduce un entero positivo, por ejemplo 5. No superes la cantidad de filas de entrenamiento.
3. Pulsa **Iniciar Entrenamiento**. Compara el resultado con otros valores de K conservando el mismo reparto.

### U11.07 · Cómo ajustar los parámetros de cada clasificador

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.7 · Entrenamiento de modelos de clasificación

En **Configuración**, elige el algoritmo para revelar sus campos. C controla cuánto se penalizan los errores en regresión logística y SVM. K determina cuántos vecinos votan. En Random Forest, la profundidad limita el crecimiento de los árboles. Anota los valores antes de comparar resultados.

### U11.08 · Cómo iniciar y supervisar una clasificación

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.8 · Entrenamiento de modelos de clasificación

1. En **Administración → Clasificación**, confirma datos, categoría y **Split Train/Test**.
2. Pulsa **Iniciar Entrenamiento** y sigue **Accuracy Actual** hasta que aparezcan **Resultados Globales**.
3. Si aparece un error de clases o vecinos, revisa el reparto y el número de ejemplos de cada clase antes de repetir.

**Referencia visual** Manual de Usuario, figura 29. Exactitud, F1 y Recall del clasificador de envíos.

### U11.09 · Cómo interpretar las métricas de clasificación

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.9 · Entrenamiento de modelos de clasificación

La **exactitud** o **Accuracy** mide el porcentaje de registros acertados. La **precisión** de una clase indica cuántos de los registros asignados a ella eran correctos. **Recall** indica cuántos casos reales de esa clase fueron detectados. **F1** combina precisión y Recall.

En **Clasificación**, compara el resultado final con otros entrenamientos sobre los mismos ejemplos. El monitor pondera las clases por su frecuencia. El historial puede dar el mismo peso a cada clase y utilizar un reparto diferente al guardar.

### U11.10 · Cómo consultar e interpretar la matriz de confusión

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.10 · Entrenamiento de modelos de clasificación

1. En **Administración → Historial Modelos**, busca un clasificador guardado y pulsa **Ver**.
2. En **Métricas y resultados**, revisa los porcentajes y busca la **Matriz de confusión**. El encabezado indica cuántos casos se clasificaron correctamente.
3. Cada fila representa la clase real y cada columna la predicha. La diagonal muestra los aciertos. Las celdas en ámbar indican errores. Si falta la matriz, comprueba los datos técnicos del guardado.

Ejemplo con clases 0 y 1. Una primera fila [8, 2] indica que ocho casos reales de clase 0 se identificaron correctamente y dos se confundieron con la clase 1. Una segunda fila [1, 9] representa un error y nueve aciertos de clase 1.

**Referencia visual** Manual de Usuario, figura 30. Orden de las clases y matriz de confusión en el detalle guardado.

### U11.11 · Cómo guardar un modelo de clasificación

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 11.11 · Entrenamiento de modelos de clasificación

1. Al terminar **Clasificación**, pulsa **Guardar Modelo**.
2. Selecciona **Nuevo** y asigna un nombre único, o elige un clasificador **Existente** para agregar una versión.
3. Pulsa **Confirmar** y localiza la versión en **Inferencia → Clasificación**. Conserva la correspondencia entre códigos y categorías.

## U12 · Entrenamiento de modelos de clustering

### U12.01 · Cómo abrir Clustering para entrenar

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.1 · Entrenamiento de modelos de clustering

1. Entra como investigador o administrador y pulsa **Administración → Clustering**.
2. Comprueba que la pantalla contiene **Dataset**, **Configuración** y el monitor de entrenamiento.

### U12.02 · Cómo seleccionar los datos para agrupamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.2 · Entrenamiento de modelos de clustering

1. En **Clustering**, selecciona una versión preparada con **Agrupamiento** y sin objetivo.
2. Verifica que contenga al menos dos variables de entrada y varias filas. Excluye identificadores de personas o tiendas al preparar los datos.

### U12.03 · Cómo configurar y ejecutar K-Means

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.3 · Entrenamiento de modelos de clustering

1. En **Clustering**, selecciona el conjunto y elige **K-Means Clustering**.
2. En **Número de Clusters (K)** introduce, por ejemplo, 3. En **Iteraciones Máximas** indica 100.
3. Pulsa **Iniciar Entrenamiento**. Verifica la cantidad de grupos y consulta el mapa cuando termine.

### U12.04 · Cómo configurar y ejecutar DBSCAN

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.4 · Entrenamiento de modelos de clustering

1. En **Clustering**, elige la versión de datos y selecciona **DBSCAN**.
2. Prueba **Epsilon** igual a 0,5 y **Muestras Mínimas** igual a 5. Usa el separador decimal que acepte tu navegador.
3. Pulsa **Iniciar Entrenamiento**. Revisa cuántos grupos encontró y qué registros aparecen como ruido, con identificador -1.

### U12.05 · Cómo configurar y ejecutar Gaussian Mixture Models

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.5 · Entrenamiento de modelos de clustering

1. Abre **Clustering**, selecciona los datos y elige **Gaussian Mixture Models**.
2. Indica el número de componentes en **Número de Clusters (K)** y el límite de iteraciones.
3. Pulsa **Iniciar Entrenamiento**. Revisa los perfiles y la separación de los grupos en el mapa.

**Referencia visual** Manual de Usuario, figura 31. Parámetros de vecindad y densidad de DBSCAN.

### U12.06 · Cómo definir grupos e iteraciones en K-Means y GMM

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.6 · Entrenamiento de modelos de clustering

1. En **Clustering**, empieza con una cantidad de grupos menor que la de observaciones y compatible con los ejemplos distintos.
2. Establece las iteraciones máximas. Conserva la misma tabla y compara, por ejemplo, dos y tres grupos.
3. Revisa si cada grupo tiene un perfil interpretable. El número asignado a un grupo puede cambiar entre ejecuciones.

### U12.07 · Cómo ajustar el radio y las muestras mínimas de DBSCAN

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.7 · Entrenamiento de modelos de clustering

En **Clustering → DBSCAN**, revisa los registros marcados como ruido. Si casi todos quedan fuera, prueba un radio mayor o menos muestras mínimas. Si todo queda en un grupo, prueba un radio menor. Cambia un parámetro por vez. El radio se aplica a variables ajustadas a una escala común.

### U12.08 · Cómo interpretar las métricas de agrupamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.8 · Entrenamiento de modelos de clustering

**Grupos** indica cuántos grupos se encontraron sin contar el ruido de DBSCAN. **Silhouette** próximo a 1 sugiere separación, cerca de 0 indica solapamiento y un valor negativo sugiere asignaciones dudosas. Si hay menos de dos grupos, un cero puede indicar que no se pudo calcular la medida.

Si **Historial Modelos** presenta Davies-Bouldin, un valor menor suele indicar grupos más separados. Compara la inercia solo entre ajustes de K-Means sobre la misma tabla. En otros métodos el monitor puede reflejar una medida diferente.

### U12.09 · Cómo leer el Mapa de Clusters (PCA)

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.9 · Entrenamiento de modelos de clustering

1. En el resultado de **Clustering**, identifica los colores de los grupos y observa si se mezclan.
2. Compara el mapa con los perfiles. La proyección resume varias columnas en dos ejes y representa hasta 1 000 puntos. La distancia visible puede ocultar diferencias del conjunto completo.

**Referencia visual** Manual de Usuario, figura 32. Tres grupos en el mapa de tiendas y su índice de silueta.

### U12.10 · Cómo asignar nombres a los grupos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.10 · Entrenamiento de modelos de clustering

1. En **Clustering → Interpretación y Etiquetado**, compara los valores de cada grupo.
2. Escribe un nombre descriptivo en **Nombre grupo...**, por ejemplo «Muchas visitas» si el perfil lo respalda.
3. Pulsa la marca **Confirmar nombre** o Intro en cada campo. Confirma los nombres antes de exportar o guardar.

**Referencia visual** Manual de Usuario, figura 33. Edición y confirmación de etiquetas de grupo.

### U12.11 · Cómo revisar datos etiquetados

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.11 · Entrenamiento de modelos de clustering

1. En los resultados de **Clustering**, abre la sección **Vista de Datos Etiquetados**.
2. Compara varias filas con el grupo y su nombre. La muestra contiene hasta 200 registros. En DBSCAN, el valor -1 puede identificar registros sin grupo.

### U12.12 · Cómo exportar el agrupamiento a Excel

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.12 · Entrenamiento de modelos de clustering

1. En **Clustering**, confirma las etiquetas y pulsa **Exportar Excel**.
2. Abre el libro y revisa **Cluster_ID** y **Cluster_Name**. Compara las primeras filas con el original y verifica el total.
3. Si tienes más de 1 000 filas, revisa las asignaciones posteriores. La exportación puede rellenar con -1 cuando falta información del mapa. Para comprobar la asignación, aplica el modelo guardado y descarga el detalle del historial de inferencias.

### U12.13 · Cómo guardar un modelo o configuración de clustering

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 12.13 · Entrenamiento de modelos de clustering

1. Tras el entrenamiento, pulsa **Guardar Modelo** para K-Means o GMM, o **Guardar Config** para DBSCAN.
2. Elige **Nuevo** e indica el nombre, o **Existente** y selecciona un modelo compatible.
3. Pulsa **Confirmar Guardado**. Revisa la versión en **Historial Modelos** y comprueba su disponibilidad en el catálogo.

**Referencia visual** Manual de Usuario, figura 34. Guardado de Tiendas-Practica como modelo nuevo.

## U13 · Guardado, versiones e historial de modelos

### U13.01 · Cómo guardar un modelo nuevo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.1 · Guardado, versiones e historial de modelos

1. Al finalizar un entrenamiento en **Administración**, pulsa **Guardar Modelo** o **Guardar Config** para DBSCAN.
2. Marca **Nuevo**. Escribe un nombre que distinga el proyecto y la tarea. Evita nombres existentes porque pueden agrupar versiones.
3. Pulsa **Confirmar** o **Confirmar Guardado**. Espera el mensaje y verifica el registro en **Historial Modelos**.

### U13.02 · Cómo añadir una versión a un modelo existente

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.2 · Guardado, versiones e historial de modelos

1. Entrena con una preparación compatible y abre la ventana de guardado.
2. Elige **Existente**. Selecciona el nombre que deseas ampliar. Si la opción está deshabilitada, comprueba que exista un modelo del mismo tipo.
3. Confirma el guardado. Comprueba que la nueva versión aparece junto a la anterior en el catálogo.

**Referencia visual** Manual de Usuario, figura 35. Selección de un modelo existente para añadir una versión.

### U13.03 · Cómo identificar el nombre y la versión de un modelo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.3 · Guardado, versiones e historial de modelos

En **Inferencia → Todos los Modelos**, busca el nombre y lee la insignia de versión de la tarjeta. Dos tarjetas pueden llevar el mismo nombre. Registra la versión completa junto con el resultado para poder repetir la operación.

### U13.04 · Cómo abrir Historial Modelos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.4 · Guardado, versiones e historial de modelos

1. Entra en **Administración** y pulsa **Historial Modelos**.
2. Comprueba que estás en **Historial de Entrenamientos / Modelos**. La lista registra operaciones de guardado. Las consultas a modelos ya creados aparecen en **Inferencia → Historial de uso**.

### U13.05 · Cómo buscar por nombre, versión o Run ID

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.5 · Guardado, versiones e historial de modelos

1. En **Historial Modelos**, escribe parte del nombre, la versión o el identificador de ejecución en **Nombre, versión o Run ID...**.
2. Espera la actualización automática del listado y revisa las coincidencias. Usa **Limpiar filtros** si un filtro anterior oculta registros.

### U13.06 · Cómo filtrar entrenamientos por tipo, estado y fecha

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.6 · Guardado, versiones e historial de modelos

1. Abre **Administración → Historial Modelos**. Elige **Tipo de modelo** y **Estado**.
2. Acota el intervalo con **Desde** y **Hasta**, y espera a que se actualice el listado. La búsqueda muestra hasta 200 registros. Si falta una ejecución antigua, acota las fechas.
3. Pulsa **Limpiar filtros** para retirar las restricciones.

**Referencia visual** Manual de Usuario, figura 36. Entrenamientos de clasificación guardados en el intervalo seleccionado.

### U13.07 · Cómo interpretar SUCCESS, FAILED y RUNNING

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.7 · Guardado, versiones e historial de modelos

**SUCCESS** indica guardado satisfactorio. **FAILED** señala un fallo. Abre **Ver** para consultar el error antes de repetir. **RUNNING** indica que aún no figura un cierre. Actualiza la búsqueda y comprueba el catálogo antes de enviar otra solicitud de guardado.

### U13.08 · Cómo consultar los detalles de un entrenamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.8 · Guardado, versiones e historial de modelos

1. En **Historial Modelos**, pulsa la fila o **Ver**.
2. Comprueba autor, versión, datos de entrada, filas, variables, objetivo y duración cuando estén disponibles.
3. Consulta **Métricas y resultados** e **Hiperparámetros**. Despliega **Datos técnicos (JSON)** para ver los valores originales. Si falló el guardado, conserva el mensaje y el Run ID.

### U13.09 · Cómo localizar los datos utilizados en un entrenamiento

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.9 · Guardado, versiones e historial de modelos

1. En el detalle de **Historial Modelos**, busca **Dataset Base**.
2. Pulsa el nombre enlazado para abrir **Gestión de Archivos**. Comprueba el nombre destacado y el identificador.
3. Si no aparece un enlace, busca el nombre en **Procesados**. Si el conjunto ya no está disponible, consulta al responsable del entrenamiento.

**Referencia visual** Manual de Usuario, figura 37. Datos de origen, parámetros y métricas de una versión de predicción.

### U13.10 · Cómo comparar dos versiones del mismo modelo

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 13.10 · Guardado, versiones e historial de modelos

1. En **Administración → Historial Modelos**, busca el modelo y pulsa **Ver** en una ejecución con estado **SUCCESS**.
2. Pulsa **Comparar versiones**. Elige la versión de referencia en **A** y la que quieres evaluar en **B**. Puedes invertirlas con el botón de las dos flechas.
3. Lee la columna **Cambio**. El cálculo resta A de B antes de redondear. Si la exactitud pasa del 80 % al 85 %, el cambio es de 5 puntos porcentuales (pp). Un MAE menor indica menos error.
4. Revisa **Datos e hiperparámetros**. Comprueba el objetivo, las filas, las variables y el reparto de prueba. Si aparece una advertencia, verifica las condiciones antes de atribuir la diferencia al algoritmo.

**Referencia visual** Manual de Usuario, figura 37a. Comparación de regresión lineal y Ridge en Ocupacion-Practica.

Si solo hay una versión, guarda otro entrenamiento con la opción **Existente** y selecciona el mismo modelo. El historial compara versiones guardadas correctamente, aunque los filtros oculten alguna de ellas.

Un guion indica que falta un valor o que la diferencia no se puede calcular. Las duraciones antiguas de 0 segundos se redondearon al guardar. No permiten determinar qué versión fue más rápida.

## U14 · Catálogo de modelos para inferencia

### U14.01 · ¿Qué es una inferencia y cuándo usarla?

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.1 · Catálogo de modelos para inferencia

Una inferencia aplica un modelo guardado a registros nuevos. Úsala cuando ya tengas una versión adecuada y necesites obtener valores, categorías o grupos. No hace falta volver a entrenar ni cargar la tabla nueva en Ingresar Docs.

### U14.02 · Cómo acceder al panel de Inferencia

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.2 · Catálogo de modelos para inferencia

1. Inicia sesión con una cuenta de D-Science.
2. En la barra superior, elige **Inferencia**. Comprueba que aparece **Panel Inferencia** con tarjetas de modelos y un buscador.

### U14.03 · Cómo consultar Todos los Modelos

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.3 · Catálogo de modelos para inferencia

1. En el menú lateral de **Inferencia**, pulsa **Todos los Modelos**.
2. Borra el texto de búsqueda y selecciona **Todos los algoritmos** en el desplegable para revisar el catálogo completo.

### U14.04 · Cómo buscar un modelo por nombre

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.4 · Catálogo de modelos para inferencia

1. En **Panel Inferencia**, escribe una parte del nombre en **Buscar modelo...**.
2. Comprueba todas las tarjetas coincidentes. Si no aparecen resultados, pulsa **Limpiar Filtros** y prueba con un fragmento más corto.

### U14.05 · Cómo filtrar el catálogo por tipo de problema

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.5 · Catálogo de modelos para inferencia

1. Desde **Inferencia**, selecciona **Predicción Numérica**, **Clasificación** o **Clustering** en el menú lateral.
2. Para filtrar con el desplegable, entra en **Todos los Modelos** y selecciona la tarea en **Todos los algoritmos**. Borra cualquier búsqueda que restrinja los resultados.

**Referencia visual** Manual de Usuario, figura 38. Catálogo con el filtro de clasificación aplicado.

### U14.06 · Cómo identificar la versión y el algoritmo de un modelo

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.6 · Catálogo de modelos para inferencia

1. En **Inferencia**, lee el nombre, la tarea y la insignia de versión en cada tarjeta.
2. Para saber si un clasificador usa, por ejemplo, un bosque o vecinos, consulta **Administración → Historial Modelos → Ver → Hiperparámetros** si tienes acceso. La tarjeta identifica la tarea y puede omitir el algoritmo concreto.
3. Si tu cuenta solo permite inferencia, confirma con el responsable del modelo qué versión y qué columnas debes utilizar.

### U14.07 · Cómo seleccionar una versión para nuevos datos

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.7 · Catálogo de modelos para inferencia

1. En **Todos los Modelos**, busca el nombre y comprueba la versión.
2. Pulsa **Inicializar Inferencia** en la tarjeta correcta. La plataforma abre el formulario propio de la tarea.
3. Si el nombre o la versión no coinciden, pulsa **Volver a mis modelos** antes de cargar el archivo.

**Referencia visual** Manual de Usuario, figura 39. Dos versiones del modelo Ocupacion-Practica.

### U14.08 · Cómo preparar un archivo compatible con un modelo guardado

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 14.8 · Catálogo de modelos para inferencia

1. Consigue la lista de variables usadas por la versión seleccionada. Conserva los mismos encabezados, unidades y escritura de categorías.
2. Prepara una fila por registro nuevo. Omite la columna que el modelo debe estimar y los campos excluidos al entrenar. Guarda como CSV separado por comas o XLSX.
3. Haz una prueba con pocas filas conocidas. Una columna ausente o categoría desconocida puede interpretarse como cero sin generar aviso. Si la respuesta parece extraña, revisa el archivo antes de procesar el lote.

**Referencia visual** Manual de Usuario, figura 40. Formulario de predicción antes de seleccionar el archivo.

## U15 · Inferencia de predicción numérica

### U15.01 · Cómo seleccionar un modelo numérico

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.1 · Inferencia de predicción numérica

1. En **Inferencia → Predicción Numérica**, busca el nombre y confirma la versión.
2. Pulsa **Inicializar Inferencia**. Comprueba que el título dice **Predicción** y que aparece **Archivo de Entrada**.

### U15.02 · Cómo cargar un CSV o Excel para predecir

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.2 · Inferencia de predicción numérica

1. En **Archivo de Entrada**, elige un CSV o XLSX de hasta 20 MB. Incluye la cabecera y las variables del entrenamiento en las mismas unidades.
2. Comprueba el nombre mostrado y espera el aviso de archivo listo. Si se indican encabezados faltantes, corrige la copia local y selecciónala de nuevo.

**Referencia visual** Manual de Usuario, figura 41. Archivo de entrada validado para la predicción.

### U15.03 · Cómo ejecutar una predicción numérica

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.3 · Inferencia de predicción numérica

1. En **Predicción**, revisa nombre, versión y archivo de entrada.
2. Pulsa **Predecir Valor** y espera mientras se muestra «Validando y procesando...».
3. Confirma el aviso de finalización y localiza **Resultados (Vista Previa)**.

### U15.04 · Cómo interpretar los valores numéricos obtenidos

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.4 · Inferencia de predicción numérica

La columna **Valor_Predicho** contiene la estimación para cada fila, redondeada a dos decimales. Si el modelo se entrenó con una cantidad de camas, interpreta el resultado en camas. Un decimal puede ser una estimación válida. Comprueba valores negativos o fuera de rango antes de emplearlos.

### U15.05 · Cómo comprobar la vista previa de predicción

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.5 · Inferencia de predicción numérica

1. En **Resultados (Vista Previa)**, compara los valores de entrada de las primeras filas con el archivo original.
2. Localiza **Valor_Predicho** y verifica la cantidad de filas mostradas. La vista previa llega hasta 100 registros.

**Referencia visual** Manual de Usuario, figura 42. Vista previa con la columna Valor_Predicho y opciones de descarga.

### U15.06 · Cómo descargar una predicción numérica

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 15.6 · Inferencia de predicción numérica

1. En los resultados pulsa **Descargar Excel** o **Exportar reporte** para obtener la muestra en CSV o PDF.
2. Para obtener todas las filas, abre **Inferencia → Historial de uso**, identifica la ejecución por fecha y versión, y elige **Descargar Resultados** en Excel o CSV.

## U16 · Inferencia de clasificación

### U16.01 · Cómo seleccionar un modelo de clasificación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.1 · Inferencia de clasificación

1. En **Inferencia → Clasificación**, localiza el clasificador y su versión.
2. Pulsa **Inicializar Inferencia** y revisa el nombre en el título de la pantalla de clasificación.

### U16.02 · Cómo cargar registros para clasificar

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.2 · Inferencia de clasificación

1. En el formulario de **Clasificación**, selecciona el CSV o XLSX que contiene los registros nuevos.
2. Revisa que las columnas coincidan con las variables de entrenamiento. Para el ejemplo de envíos conserva **peso_kg** y **distancia_km** y omite **clase**.

**Referencia visual** Manual de Usuario, figura 43. Datos de envíos listos para clasificar.

### U16.03 · Cómo ejecutar una clasificación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.3 · Inferencia de clasificación

1. Comprueba el nombre y la versión del clasificador que aparece en pantalla.
2. Pulsa **Clasificar** y espera hasta ver la tabla. Si la sesión expiró, vuelve a entrar y consulta el historial antes de repetir.

### U16.04 · Cómo interpretar la categoría y la confianza

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.4 · Inferencia de clasificación

**Predicción** identifica la categoría que recibió cada fila. Si aparece un código, consulta la correspondencia del modelo antes de asignarle significado. En el ejemplo de envíos, 0 indica estándar y 1 especial. Otros modelos pueden usar códigos distintos.

Si aparece **Confianza**, el porcentaje expresa el grado de confianza que el modelo asigna a esa predicción. Un 90 % en una fila no significa que se haya verificado su categoría ni describe la exactitud global del clasificador.

### U16.05 · Cómo consultar la vista previa de clasificación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.5 · Inferencia de clasificación

1. En **Resultados (Vista Previa)**, localiza la categoría y comprueba la fila de origen.
2. Compara los recuentos visibles con la muestra. Solo se muestran hasta 100 registros, por lo que la distribución del archivo completo puede ser distinta.

**Referencia visual** Manual de Usuario, figura 44. Categorías y confianza de las predicciones para cuatro envíos.

### U16.06 · Cómo descargar los resultados de clasificación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 16.6 · Inferencia de clasificación

1. Para la muestra, pulsa **Descargar Excel** o elige CSV o PDF en **Exportar reporte**.
2. Para el conjunto completo, abre **Historial de uso** y elige **Descargar Resultados** en la fila del clasificador. Comprueba la versión y la cantidad de registros.

## U17 · Inferencia de clustering

### U17.01 · Cómo seleccionar un modelo de clustering

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.1 · Inferencia de clustering

1. En **Inferencia → Clustering**, busca el modelo de agrupamiento y verifica su versión.
2. Pulsa **Inicializar Inferencia**. Comprueba que aparece el título **Segmentación** con el nombre del modelo.

### U17.02 · Cómo cargar nuevos datos para segmentación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.2 · Inferencia de clustering

1. En **Segmentación**, selecciona un CSV o XLSX de hasta 25 MB.
2. Conserva las mismas variables y unidades que se usaron para formar los grupos. En el ejemplo de tiendas incluye **visitas** y **compras** sin añadir un número de grupo.

**Referencia visual** Manual de Usuario, figura 45. Datos de tiendas listos para asignar grupos.

### U17.03 · Cómo ejecutar la asignación de grupos

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.3 · Inferencia de clustering

1. Revisa el archivo de entrada del formulario **Segmentación**.
2. Pulsa **Asignar Grupos**. Espera a que aparezca **Datos Segmentados**. Si no hay filas, revisa que la tabla incluya datos después de la cabecera.

### U17.04 · Cómo interpretar los grupos asignados y sus etiquetas

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.4 · Inferencia de clustering

Lee **Grupo Asignado**. Puede aparecer un nombre elegido durante el entrenamiento o un valor como «Grupo 2». El número identifica un grupo dentro de una versión. No establece un orden de calidad ni garantiza equivalencia entre versiones.

En modelos DBSCAN, la inferencia utiliza la etiqueta del ejemplo de entrenamiento más cercano. El valor -1 puede señalar ruido. La asignación a registros nuevos no vuelve a formar grupos con todo el archivo.

### U17.05 · Cómo consultar los datos segmentados

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.5 · Inferencia de clustering

1. En **Datos Segmentados**, compara el grupo asignado con las variables de cada registro.
2. Revisa más de una fila por grupo y confirma que los perfiles son razonables. La pantalla presenta hasta 100 filas.

**Referencia visual** Manual de Usuario, figura 46. Grupos asignados a tres tiendas nuevas.

### U17.06 · Cómo descargar una segmentación

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 17.6 · Inferencia de clustering

1. Pulsa **Descargar Excel** o usa **Exportar reporte** para la vista previa.
2. Para todas las filas entra a **Historial de uso → Descargar Resultados**. Revisa el nombre de grupo y el campo **ID_Grupo** en el archivo descargado.

## U18 · Exportación de resultados e historial de uso

### U18.01 · Cómo descargar una vista previa en Excel

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.1 · Exportación de resultados e historial de uso

1. En una inferencia finalizada, pulsa **Descargar Excel**.
2. Abre el archivo XLSX descargado. Compara encabezados y filas con la tabla que ves en pantalla. Para más de 100 registros, usa la descarga de **Historial de uso**.

### U18.02 · Cómo exportar una vista previa en CSV

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.2 · Exportación de resultados e historial de uso

1. En los resultados de predicción, clasificación o clustering, pulsa **Exportar reporte → Descargar CSV**.
2. Importa el archivo en tu aplicación de hojas de cálculo usando coma como separador. Revisa que la cabecera se distribuya en varias columnas.

### U18.03 · Cómo guardar un reporte de inferencia en PDF

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.3 · Exportación de resultados e historial de uso

1. En los resultados, abre **Exportar reporte**. Pulsa **Descargar PDF** en predicción o **Exportar a PDF (imprimir)** en clasificación o clustering.
2. Si el navegador pide permiso para abrir una ventana, permítelo para D-Science. En la ventana de impresión elige **Guardar como PDF** o la impresora PDF disponible.
3. Comprueba las páginas y columnas. Usa orientación horizontal si la tabla es ancha. Guarda el archivo y vuelve a abrirlo para comprobarlo.

**Referencia visual** Manual de Usuario, figura 47. Opciones de exportación en la pantalla de clasificación.

**Referencia visual** Manual de Usuario, figura 48. Vista de impresión del reporte con el destino Guardar como PDF.

### U18.04 · Cómo distinguir la muestra del archivo completo

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.4 · Exportación de resultados e historial de uso

Los botones de la pantalla de resultados trabajan con la vista previa. Para recuperar todas las filas almacenadas, abre **Inferencia → Historial de uso** y utiliza la acción **Descargar Resultados** de esa ejecución.

### U18.05 · ¿Por qué solo se exportan 100 filas en los reportes?

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.5 · Exportación de resultados e historial de uso

La vista previa contiene hasta 100 filas. Aunque el reporte PDF indique un límite de 500, solo puede incluir las filas disponibles en la vista. En un lote de 125 registros, espera hasta 100 en la descarga inmediata y 125 en el detalle histórico si se guardó correctamente.

### U18.06 · Cómo acceder al Historial de uso

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.6 · Exportación de resultados e historial de uso

1. Entra en **Inferencia** y pulsa **Historial de uso** en el menú lateral.
2. Comprueba el título **Historial de Inferencias**. Los perfiles de usuario e investigador consultan sus propias ejecuciones. El administrador puede consultar las de otras cuentas.

### U18.07 · Cómo buscar una inferencia por modelo o usuario

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.7 · Exportación de resultados e historial de uso

1. En **Historial de uso**, escribe el nombre del modelo en **Buscar modelo o usuario...**.
2. Si eres administrador, también puedes filtrar por nombre de usuario. Borra la búsqueda para recuperar las filas cargadas. El buscador actúa sobre las 50 ejecuciones más recientes disponibles para tu cuenta.

### U18.08 · Cómo identificar una ejecución anterior

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.8 · Exportación de resultados e historial de uso

1. En **Historial de Inferencias**, revisa la fecha y la hora de la fila.
2. Confirma nombre, tipo y versión del modelo. Si hay ejecuciones similares, contrasta la hora con la de tu archivo de entrada.

**Referencia visual** Manual de Usuario, figura 49. Búsqueda de la ejecución por nombre del modelo.

### U18.09 · Cómo volver a descargar resultados completos en CSV o Excel

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 18.9 · Exportación de resultados e historial de uso

1. En **Historial de uso**, pulsa **Descargar Resultados** en la fila adecuada.
2. Elige **Formato Excel (.xlsx)** o **Formato CSV (.csv)**.
3. Abre la descarga y cuenta las filas sin incluir el encabezado. Si aparece «No hay registros detallados», conserva la hora, el nombre y la versión para solicitar ayuda.

**Referencia visual** Manual de Usuario, figura 50. Formatos de descarga del detalle de una inferencia.

## U19 · Uso del asistente conversacional

### U19.01 · Cómo abrir y cerrar el asistente

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.1 · Uso del asistente conversacional

1. Pulsa el botón flotante **Abrir chat** de D-Science.
2. Localiza el encabezado **Asistente**. Para ocultar la ventana, pulsa la cruz **Cerrar**. Cerrar la ventana no equivale a cerrar la sesión de D-Science.

### U19.02 · Cómo consultar al asistente en modo invitado

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.2 · Uso del asistente conversacional

1. Desde la portada, abre el chat y comprueba que indique «No has iniciado sesión».
2. Escribe una pregunta y envíala. Copia cualquier respuesta que necesites antes de recargar o iniciar sesión. El historial de invitado es temporal.

**Referencia visual** Manual de Usuario, figura 51. Asistente abierto sin sesión y aviso de conversación temporal.

### U19.03 · Cómo utilizar el asistente con una cuenta

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.3 · Uso del asistente conversacional

1. Pulsa **Login** en el chat o inicia sesión desde D-Science.
2. Abre el asistente de nuevo y comprueba que diga «Conectado como» con tu nombre. Revisa **Mis conversaciones** antes de empezar.

### U19.04 · Cómo seleccionar un modelo de lenguaje

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.4 · Uso del asistente conversacional

1. En la parte inferior del asistente, despliega **Modelo**.
2. Selecciona uno de los modelos disponibles para la conversación. Si uno no responde, prueba otro disponible. Este selector es independiente del catálogo de Inferencia.

### U19.05 · Cómo enviar una pregunta y leer la respuesta

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.5 · Uso del asistente conversacional

1. En **Escribe un mensaje...**, plantea una pregunta concreta. Por ejemplo, «¿Cómo comparo dos errores MAE obtenidos con los mismos datos?».
2. Pulsa **Enviar** o Intro. Espera a que termine «Pensando» y revisa la respuesta.
3. Si falta contexto, formula otra pregunta. Contrasta las indicaciones con las opciones visibles de D-Science antes de cambiar datos o eliminar archivos.

**Referencia visual** Manual de Usuario, figura 52. Selección del modelo de lenguaje con una pregunta preparada.

### U19.06 · Cómo iniciar una conversación nueva

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.6 · Uso del asistente conversacional

1. En el asistente, pulsa **Nuevo Chat**.
2. Comprueba que aparece una conversación seleccionada en **Mis conversaciones**. Escribe la primera pregunta para comenzar el nuevo tema.

### U19.07 · Cómo consultar conversaciones anteriores

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.7 · Uso del asistente conversacional

1. Inicia sesión con la cuenta que utilizaste para conversar y abre el asistente.
2. Selecciona el título correspondiente en **Mis conversaciones**. Comprueba que aparecen los mensajes esperados antes de enviar una continuación.

### U19.08 · Cómo cambiar el nombre de una conversación

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.8 · Uso del asistente conversacional

1. En **Mis conversaciones**, pulsa el lápiz **Renombrar** junto al título.
2. Escribe un nombre breve, por ejemplo «Comparación de modelos». Pulsa Intro para confirmar o Esc para cancelar.
3. Comprueba que el nuevo nombre aparece en la lista.

**Referencia visual** Manual de Usuario, figura 53. Cambio del título de una conversación.

### U19.09 · Cómo conservar el historial del asistente

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.9 · Uso del asistente conversacional

1. Antes de escribir mensajes que necesites recuperar, comprueba que aparezca «Conectado como».
2. Después de recibir la respuesta, vuelve a seleccionar la conversación para verificar su contenido. Al iniciar otra sesión usa la misma cuenta. No presupongas que el chat temporal se transferirá al iniciar sesión.

### U19.10 · Qué hacer si el asistente no responde

**Público** Consulta general  
**Fuente** Manual de Usuario § 19.10 · Uso del asistente conversacional

1. Comprueba tu conexión y espera a que termine el indicador de actividad. Copia el texto pendiente antes de recargar.
2. Vuelve a abrir el asistente, revisa el selector **Modelo** y prueba una pregunta breve. Si usas el historial, verifica la cuenta activa.
3. Si falla de nuevo, informa del nombre mostrado del modelo, el mensaje de error y la hora. Evita compartir claves o información privada en el chat o en capturas de soporte.

## U20 · Tutoriales completos de uso

### U20.01 · Cómo cargar un CSV y preparar los datos para entrenar

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 20.1 · Tutoriales completos de uso

1. Con una cuenta de investigador o administrador, abre **Administración → Ingresar Docs**. Selecciona `envios.csv` de la carpeta **ejemplos**.
2. Comprueba los encabezados **peso_kg**, **distancia_km** y **clase**. Pulsa **Iniciar Ingesta** y espera **Operación Exitosa**.
3. En **Pre-Procesamiento**, selecciona `envios.csv` en **Documento Origen**. Elige **Clasificación**.
4. Mantén las tres columnas marcadas en **Usar** y elige **clase** como **Objetivo**. Escribe **Envios-clase-v1** en **Nombre de Versión**.
5. Pulsa **Ejecutar Procesamiento**. Comprueba 60 filas y dos columnas de entrada. Localiza **Envios-clase-v1** en **Gestión de Archivos → Procesados**.

**Referencia visual** Manual de Usuario, figura 54. Envios-clase-v1 con 60 registros y dos variables de entrada.

### U20.02 · Cómo entrenar y utilizar un modelo de ocupación de camas hospitalarias

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 20.2 · Tutoriales completos de uso

1. En **Administración → Ingresar Docs**, sube `camas.csv` y pulsa **Iniciar Ingesta**. Los valores son ficticios y solo sirven para practicar.
2. En **Pre-Procesamiento**, elige `camas.csv` y **Predicción**. Conserva ambas columnas de capacidad y marca **camas_ocupadas_planta** como objetivo. Nombra la versión **Camas-v1** y pulsa **Ejecutar Procesamiento**.
3. En **Administración → Predicción**, selecciona **Camas-v1**, confirma el objetivo, elige **Regresión Lineal** y ajusta el reparto a 80 %. Pulsa **Iniciar Entrenamiento**.
4. Revisa MAE y R². Pulsa **Guardar Modelo → Nuevo**, escribe **Ocupacion-Practica** y pulsa **Confirmar**. Si el nombre ya existe, utiliza un sufijo propio.
5. En **Inferencia → Predicción Numérica**, abre la tarjeta de la versión guardada con **Inicializar Inferencia**. Selecciona `camas_nuevas.csv` y pulsa **Predecir Valor**.
6. Comprueba **Valor_Predicho**. El lote contiene 125 registros. Recupera el detalle en **Historial de uso → Descargar Resultados → Formato Excel** y verifica 125 filas de datos.

**Ejemplo de entrenamiento** `camas.csv` (60 registros). Cabecera y dos primeras filas.

```csv
camas_iniciales_planta,camas_habilitadas_planta,camas_ocupadas_planta
40,40,29
45,52,35
```

**Ejemplo de inferencia** `camas_nuevas.csv` (125 registros). Cabecera y dos primeras filas.

```csv
camas_iniciales_planta,camas_habilitadas_planta
42,42
47,52
```

### U20.03 · Cómo entrenar y utilizar un clasificador de envíos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 20.3 · Tutoriales completos de uso

1. En **Gestión de Archivos → Procesados**, busca **Envios-clase-v1**. Si falta, carga `envios.csv` en **Ingresar Docs**. En **Pre-Procesamiento**, elige **Clasificación**, marca **clase** como objetivo y ejecuta con ese nombre de versión.
2. En **Administración → Clasificación**, elige **Envios-clase-v1**, selecciona **Regresión Logística** y usa un 80 % para entrenamiento.
3. Pulsa **Iniciar Entrenamiento**, revisa **Resultados Globales** y guarda con **Nuevo** bajo el nombre **Envios-Practica**.
4. En **Inferencia → Clasificación**, inicializa la versión guardada. Selecciona `envios_nuevos.csv` y pulsa **Clasificar**.
5. Verifica cuatro resultados. En los datos de práctica 0 representa envío estándar y 1 envío especial. Revisa la confianza si está disponible.

**Referencia visual** Manual de Usuario, figura 55. Resultados de los cuatro registros de envios_nuevos.csv.

**Ejemplo de entrenamiento** `envios.csv` (60 registros). Cabecera y dos primeras filas.

```csv
peso_kg,distancia_km,clase
1,10,0
14,119,1
```

**Ejemplo de inferencia** `envios_nuevos.csv` (4 registros). Cabecera y dos primeras filas.

```csv
peso_kg,distancia_km
2,18
15,145
```

### U20.04 · Cómo segmentar tiendas mediante clustering y etiquetar los grupos

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 20.4 · Tutoriales completos de uso

1. Carga `tiendas.csv` en **Administración → Ingresar Docs**. En **Pre-Procesamiento** elige **Agrupamiento**, conserva **visitas** y **compras**, escribe **Tiendas-v1** y ejecuta el procesamiento.
2. En **Administración → Clustering**, selecciona **Tiendas-v1** y **K-Means Clustering**. Define tres grupos y 100 iteraciones. Pulsa **Iniciar Entrenamiento**.
3. Compara los promedios en **Interpretación y Etiquetado**. Asigna «Pocas visitas», «Visitas medias» y «Muchas visitas» según los valores, sin asumir un orden de identificadores. Confirma cada nombre.
4. Pulsa **Guardar Modelo → Nuevo**, escribe **Tiendas-Practica** y pulsa **Confirmar Guardado**.
5. En **Inferencia → Clustering**, inicializa la versión guardada. Carga `tiendas_nuevas.csv` y pulsa **Asignar Grupos**. Comprueba las tres filas y sus etiquetas.

**Ejemplo de entrenamiento** `tiendas.csv` (60 registros). Cabecera y dos primeras filas.

```csv
visitas,compras
30,5
111,28
```

**Ejemplo de inferencia** `tiendas_nuevas.csv` (3 registros). Cabecera y dos primeras filas.

```csv
visitas,compras
34,7
116,30
```

### U20.05 · Cómo entrenar una nueva versión de un modelo existente

**Público** Investigadores y administradores  
**Fuente** Manual de Usuario § 20.5 · Tutoriales completos de uso

1. Con una cuenta de investigador o administrador, comprueba que **Ocupacion-Practica** existe en el catálogo y anota su versión. Necesitas la preparación **Camas-v1** con objetivo **camas_ocupadas_planta**.
2. Abre **Administración → Predicción** y elige **Camas-v1**. Selecciona **Ridge Regression**, Alpha igual a 1 y reparto del 80 %.
3. Pulsa **Iniciar Entrenamiento**. Revisa las métricas y elige **Guardar Modelo → Existente**.
4. Selecciona **Ocupacion-Practica** y pulsa **Confirmar**. En **Historial Modelos**, busca el nombre y compara las dos versiones, sus fechas y sus métricas.
5. Para verificar el cambio, aplica cada versión al mismo archivo `camas_nuevas.csv` y compara los valores de las mismas filas.

**Referencia visual** Manual de Usuario, figura 56. Dos versiones de Ocupacion-Practica en Predicción Numérica.

### U20.06 · Cómo realizar una inferencia con un modelo ya entrenado

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 20.6 · Tutoriales completos de uso

1. Inicia sesión y abre **Inferencia → Todos los Modelos**. Para practicar, necesitas una versión de **Envios-Practica** entrenada con **peso_kg** y **distancia_km**.
2. Busca el nombre, confirma la versión y pulsa **Inicializar Inferencia**.
3. Selecciona `envios_nuevos.csv` y pulsa **Clasificar**. Para otro modelo, solicita al responsable una tabla compatible antes de ejecutar.
4. Compara las cuatro filas de entrada con las cuatro respuestas y pulsa **Descargar Excel**. Para cambiar de versión utiliza **Volver a mis modelos**.

**Referencia visual** Manual de Usuario, figura 57. Archivo de práctica seleccionado para Envios-Practica.

### U20.07 · Cómo generar un reporte y recuperar el detalle desde el historial

**Público** Usuarios de D-Science  
**Fuente** Manual de Usuario § 20.7 · Tutoriales completos de uso

1. En **Inferencia → Predicción Numérica**, selecciona una versión de **Ocupacion-Practica** entrenada con las dos columnas de capacidad de `camas.csv`.
2. Pulsa **Inicializar Inferencia**, carga `camas_nuevas.csv` y selecciona **Predecir Valor**. Anota la hora y la versión.
3. En **Exportar reporte**, pulsa **Descargar PDF**. Elige **Guardar como PDF** y conserva el reporte de la muestra.
4. Abre **Historial de uso**, busca el modelo y localiza la misma hora y versión. Pulsa **Descargar Resultados → Formato CSV**.
5. Abre el archivo y comprueba que hay 125 registros más la cabecera. El PDF de la vista previa contiene hasta 100 registros.

**Referencia visual** Manual de Usuario, figura 58. El último valor aparece en la fila 126, después de 125 registros y una cabecera.

### U20.08 · Cómo crear una cuenta de investigador y comprobar sus permisos

**Público** Administradores  
**Fuente** Manual de Usuario § 20.8 · Tutoriales completos de uso

1. Inicia sesión como administrador y abre **Administración → Usuarios**. Usa una cuenta de prueba autorizada. Busca el correo para comprobar que no existe.
2. En **Nuevo Usuario**, introduce el nombre, correo y una contraseña única. Elige **Investigador** en **Rol de Acceso**.
3. Pulsa **Guardar Usuario**. Busca el correo completo y verifica que la fila indique Investigador.
4. Solicita a la persona que acceda con su propia cuenta y compruebe que dispone de **Inferencia**, **Ingresar Docs** y **Pre-Procesamiento**. El menú **Usuarios** debe quedar reservado al administrador.
5. Si el rol es incorrecto, abre **Editar usuario**, corrígelo y pulsa **Actualizar Usuario**. Pide que vuelva a iniciar sesión.

**Referencia visual** Manual de Usuario, figura 59. Confirmación del alta y comprobación del rol Investigador.

## U21 · Preguntas frecuentes

### U21.01 · ¿Cómo obtengo una cuenta de D-Science?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.1 · Preguntas frecuentes

Solicita el alta al administrador de tu organización. Indica nombre, correo y si necesitas aplicar modelos, entrenarlos o administrar cuentas. La pantalla de inicio de sesión no ofrece registro autónomo.

### U21.02 · ¿Por qué no puedo acceder al panel de Administración?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.2 · Preguntas frecuentes

El perfil Usuario permite aplicar modelos en **Inferencia**. Para cargar datos y entrenar necesitas el perfil Investigador o Administrador. Si el administrador acaba de modificar tu rol, cierra sesión y vuelve a entrar.

### U21.03 · ¿Qué diferencia hay entre un archivo original y uno procesado?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.3 · Preguntas frecuentes

El original conserva la tabla ingresada en **Raw Data**. Un procesado es una preparación con las variables elegidas y una tarea concreta. Puedes preparar varias versiones a partir del mismo archivo.

### U21.04 · ¿Es obligatorio preprocesar antes de entrenar?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.4 · Preguntas frecuentes

Sí. Las pantallas de entrenamiento utilizan versiones procesadas. Si alguien ya preparó una versión compatible, selecciónala en **Dataset**. Para aplicar un modelo guardado basta con un archivo compatible de nuevos registros.

### U21.05 · ¿Qué diferencia hay entre predicción, clasificación y clustering?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.5 · Preguntas frecuentes

Predicción devuelve una cantidad. Clasificación asigna una categoría conocida. Clustering encuentra grupos parecidos. Por ejemplo, puedes estimar el importe de una compra, decidir el tipo de envío o agrupar tiendas por actividad.

### U21.06 · ¿Cómo sé qué algoritmo utilizar?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.6 · Preguntas frecuentes

Define primero la tarea. Como punto de partida, prueba regresión lineal para estimar cantidades, regresión logística para clases y K-Means si puedes proponer un número de grupos. Compara variantes con los mismos datos y considera el tipo de error que importa en tu trabajo.

### U21.07 · ¿Qué pasa si elijo mal la columna objetivo?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.7 · Preguntas frecuentes

El entrenamiento puede terminar y responder a una pregunta diferente. Prepara otra versión en **Pre-Procesamiento** con el objetivo correcto, comprueba el campo TARGET y vuelve a entrenar. El cambio de preparación no modifica modelos ya guardados.

### U21.08 · ¿Puedo entrenar varios modelos con los mismos datos?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.8 · Preguntas frecuentes

Sí. Utiliza el mismo conjunto procesado para probar algoritmos de la misma tarea. Si cambias de tarea o de objetivo, vuelve al original y crea otra preparación. Distingue las pruebas por nombre o versión.

### U21.09 · ¿Qué diferencia hay entre modelo nuevo y nueva versión?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.9 · Preguntas frecuentes

**Nuevo** crea un modelo cuando el nombre está libre. **Existente** agrupa una versión adicional bajo un nombre ya utilizado. Si cambias la pregunta o las variables esperadas, usa un nombre diferente para evitar confusiones.

### U21.10 · ¿Qué diferencia hay entre entrenamiento e inferencia?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.10 · Preguntas frecuentes

Durante el entrenamiento el sistema aprende patrones a partir de ejemplos. La inferencia aplica una versión guardada a datos nuevos. Los dos procesos tienen historiales distintos.

### U21.11 · ¿Puedo usar un modelo sin volver a entrenarlo?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.11 · Preguntas frecuentes

Sí. En **Inferencia → Todos los Modelos**, localiza la versión y pulsa **Inicializar Inferencia**. Utiliza los encabezados y las unidades que espera esa versión.

### U21.12 · ¿Puedo recuperar resultados de una inferencia anterior?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.12 · Preguntas frecuentes

En **Inferencia → Historial de uso**, busca el nombre y la fecha. Pulsa **Descargar Resultados** y elige Excel o CSV. La pantalla carga hasta 50 ejecuciones recientes. Si necesitas una más antigua que no aparece, consulta al administrador.

### U21.13 · ¿Por qué el PDF tiene menos registros que la descarga histórica?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.13 · Preguntas frecuentes

El PDF se genera con la vista previa de hasta 100 filas. La descarga de **Historial de uso** recupera el detalle almacenado. Para crear un PDF de todas las filas, descarga el Excel del historial y utiliza la impresión de tu aplicación de hojas de cálculo.

### U21.14 · ¿Se guardan las conversaciones con el asistente?

**Público** Consulta general  
**Fuente** Manual de Usuario § 21.14 · Preguntas frecuentes

Con una sesión iniciada se asocian a tu cuenta y puedes abrirlas en **Mis conversaciones**. En modo invitado son temporales. Guarda cualquier texto que necesites antes de recargar la página o salir del modo invitado.

## U22 · Solución de problemas comunes

### U22.01 · No puedo iniciar sesión u olvidé mi contraseña

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.1 · Solución de problemas comunes

1. Comprueba que utilizas el correo registrado, sin espacios sobrantes, y revisa las mayúsculas de la contraseña.
2. Si aparece «Usuario no encontrado», pide que verifiquen el correo. Si aparece «Contraseña incorrecta» y no la recuerdas, solicita al administrador un cambio de clave.

### U22.02 · Mi sesión ha expirado

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.2 · Solución de problemas comunes

1. Anota la tarea y el nombre del archivo o modelo. Conserva cualquier resultado visible que necesites.
2. Vuelve a iniciar sesión. Revisa el historial o el listado de archivos antes de repetir una operación que pudo quedar registrada.

### U22.03 · Aparece un mensaje de acceso no autorizado

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.3 · Solución de problemas comunes

1. Pulsa **Volver al Dashboard** y confirma que puedes abrir Inferencia.
2. Comprueba con el administrador el rol asignado. Un investigador puede preparar modelos, pero la gestión de usuarios requiere un administrador.

### U22.04 · El archivo no se carga o su formato no es compatible

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.4 · Solución de problemas comunes

1. Identifica si estás en **Ingresar Docs** o en una pantalla de inferencia. Usa CSV o XLSX y revisa los límites de esa pantalla.
2. Reduce la prueba a una tabla pequeña con cabecera. En una carga múltiple, verifica en **Raw Data** qué archivos ya llegaron antes de reintentar.

### U22.05 · La vista previa muestra columnas incorrectas

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.5 · Solución de problemas comunes

1. Abre el CSV en un editor y comprueba la primera línea. Si todo aparece en una columna, vuelve a exportar con comas y revisa las comillas.
2. En Excel coloca la tabla en la primera hoja, sin título adicional. Si la vista previa no admite el libro, revisa el archivo en tu equipo antes de subirlo.

### U22.06 · No aparecen las columnas del documento seleccionado

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.6 · Solución de problemas comunes

1. En **Gestión de Archivos → Raw Data**, pulsa **Refrescar** y confirma que la carga finalizó.
2. En **Pre-Procesamiento**, vuelve a seleccionar el documento. Si la tabla sigue vacía, comprueba que el original tenga cabecera y al menos una fila de datos.

**Referencia visual** Manual de Usuario, figura 60. Aviso cuando no se pueden recuperar las columnas del original.

### U22.07 · No puedo completar el preprocesamiento

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.7 · Solución de problemas comunes

1. En **Pre-Procesamiento**, completa **Documento Origen** y **Nombre de Versión**. Selecciona al menos dos columnas en **Usar**.
2. Para clasificación o predicción marca el objetivo y verifica TARGET. Para agrupamiento conserva dos o más entradas. Pulsa **Ejecutar Procesamiento** y anota el mensaje si falla.

### U22.08 · El conjunto procesado no aparece para entrenar

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.8 · Solución de problemas comunes

1. Busca el nombre de la versión en **Gestión de Archivos → Procesados**. Comprueba el tipo de tarea.
2. Vuelve a abrir la pantalla de entrenamiento correspondiente. Si preparaste la tabla para otra tarea, crea una versión nueva desde el original.

### U22.09 · El entrenamiento se interrumpe o muestra un error

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.9 · Solución de problemas comunes

1. Anota conjunto, algoritmo, parámetros y mensaje. Comprueba que haya suficientes filas y columnas y que el objetivo sea válido.
2. En clasificación revisa ejemplos por clase y cantidad de vecinos. En clustering usa al menos dos variables y limita los grupos a los datos disponibles. Reintenta tras corregir la causa.

### U22.10 · No puedo guardar el modelo entrenado

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.10 · Solución de problemas comunes

1. Espera las métricas finales. Comprueba el nombre de modelo o la selección en **Existente**.
2. Busca en **Historial Modelos** la operación por hora y estado. Si figura FAILED, abre **Ver** y copia el mensaje. Si figura RUNNING, comprueba el catálogo antes de reintentar.

**Referencia visual** Manual de Usuario, figura 61. Guardado fallido al solicitar 80 vecinos con solo 48 ejemplos de entrenamiento.

### U22.11 · El modelo guardado no aparece en Inferencia

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.11 · Solución de problemas comunes

1. Abre **Todos los Modelos**, borra la búsqueda y selecciona **Todos los algoritmos**. Vuelve a abrir el catálogo si estaba abierto durante el guardado.
2. Pide al responsable que verifique SUCCESS, nombre y versión en **Historial Modelos**. Completar el monitor sin guardar no crea una tarjeta.

### U22.12 · El archivo de inferencia contiene columnas incompatibles

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.12 · Solución de problemas comunes

1. Compara la cabecera con la plantilla de la versión exacta. Revisa tildes, espacios, mayúsculas, separador y unidades.
2. Corrige los encabezados o consigue los datos que faltan. Evita inventar ceros para pasar la validación. Prueba unas pocas filas antes de reenviar el lote.

### U22.13 · La inferencia no genera resultados

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.13 · Solución de problemas comunes

1. Confirma que elegiste la versión correcta y que el archivo contiene datos debajo de la cabecera.
2. Revisa **Historial de uso** por si la operación terminó. Si no aparece, prueba una muestra pequeña y registra el mensaje que devuelve la pantalla.

### U22.14 · No puedo descargar un archivo Excel o CSV

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.14 · Solución de problemas comunes

1. Comprueba la carpeta de descargas y los permisos del navegador. Si la vista previa está vacía, revisa **Historial de uso → Descargar Resultados**.
2. Prueba el otro formato. Si la aplicación avisa de que falta el detalle, conserva el nombre del modelo, la versión y la hora para solicitar ayuda.

### U22.15 · El navegador bloquea la generación del PDF

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.15 · Solución de problemas comunes

1. Permite ventanas emergentes para la dirección de D-Science en el aviso del navegador.
2. Vuelve a pulsar **Exportar reporte** y elige PDF. Si el diálogo queda detrás de la ventana principal, selecciónalo y confirma **Guardar como PDF**.

### U22.16 · El historial está vacío o incompleto

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.16 · Solución de problemas comunes

1. Para entrenamientos guardados usa **Administración → Historial Modelos → Limpiar filtros**. Para inferencias usa **Inferencia → Historial de uso** y borra el texto de búsqueda.
2. Confirma la cuenta y la fecha. El panel de uso muestra hasta 50 ejecuciones recientes. Si el registro sigue ausente, informa de la versión y hora.

### U22.17 · El asistente no muestra modelos disponibles

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.17 · Solución de problemas comunes

1. Comprueba tu conexión y vuelve a abrir **Asistente → Modelo**. Guarda el texto del chat invitado antes de recargar.
2. Si la lista continúa vacía o ninguna opción responde, indica al administrador si el resto de D-Science funciona y a qué hora ocurrió el fallo.

### U22.18 · La plataforma presenta errores de conexión

**Público** Consulta general  
**Fuente** Manual de Usuario § 22.18 · Solución de problemas comunes

1. Comprueba la dirección y tu acceso a la red institucional. Conserva el trabajo visible antes de recargar.
2. Si el catálogo ofrece **Reintentar conexión**, pulsa una vez. Si persiste, informa de la pantalla, hora, operación y texto del error. Oculta contraseñas, correos y datos privados al enviar capturas.

**Referencia visual** Manual de Usuario, figura 62. Error del catálogo y botón para reintentar la conexión.

## U23 · Glosario de términos de D-Science

### U23.01 · Términos sobre archivos y conjuntos de datos

**Público** Consulta general  
**Fuente** Manual de Usuario § 23.1 · Glosario de términos de D-Science

**Dataset o conjunto de datos** es una tabla de observaciones. Cada **registro** es una fila. Cada **variable** es una columna. La **cabecera** contiene los nombres de las variables.

**CSV** es un archivo de texto con valores separados por delimitadores. **XLSX** es un libro de Excel. **Ingesta** es la incorporación de una tabla a D-Science. **Raw Data** es el listado de originales ingresados.

### U23.02 · Términos de preprocesamiento

**Público** Consulta general  
**Fuente** Manual de Usuario § 23.2 · Glosario de términos de D-Science

Una **característica**, **Feature** o **X** es una entrada del modelo. El **objetivo**, **Target** o **Y** es el dato conocido que se quiere aprender a estimar. **Codificar** una categoría consiste en representarla con un código. Una **versión procesada** conserva la selección de variables para una tarea.

### U23.03 · Términos de algoritmos y entrenamiento

**Público** Consulta general  
**Fuente** Manual de Usuario § 23.3 · Glosario de términos de D-Science

Un **algoritmo** es el procedimiento de aprendizaje. Un **modelo** es el resultado de aplicarlo a los datos. Un **hiperparámetro** es una opción definida antes del entrenamiento, como la cantidad de árboles. **Split Train/Test** reparte ejemplos entre aprendizaje y evaluación.

La **regresión** estima cantidades. La **clasificación** asigna categorías. Un **cluster** es un grupo de observaciones similares. **PCA** resume varias variables en los dos ejes del mapa de agrupamiento.

### U23.04 · Términos de evaluación de modelos

**Público** Consulta general  
**Fuente** Manual de Usuario § 23.4 · Glosario de términos de D-Science

**MAE** es el error absoluto medio. **MSE** es el error cuadrático medio. **R²** compara el ajuste con una referencia basada en la media. **Accuracy** es la proporción de aciertos. **Recall** mide la detección de casos reales de una clase. **F1** combina precisión y Recall. **Silhouette** resume la separación de los grupos.

### U23.05 · Términos de versiones, inferencia e historial

**Público** Consulta general  
**Fuente** Manual de Usuario § 23.5 · Glosario de términos de D-Science

El **Run ID** identifica una ejecución registrada de guardado. La **versión del modelo** identifica el modelo concreto que puedes aplicar. Una **inferencia** genera resultados para nuevos registros. La **vista previa** es una muestra. El **detalle histórico** reúne las filas almacenadas para esa ejecución.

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
