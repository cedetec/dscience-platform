export function trainingFailure(raw) {
  const detail = String(raw || "");
  const neighbors = detail.match(/n_neighbors\s*=\s*(\d+)/i)?.[1];
  const rows = detail.match(/n_samples_fit\s*=\s*(\d+)/i)?.[1];
  if (neighbors && rows) {
    return {
      title: "Demasiados vecinos para los datos disponibles",
      action: `Configuraste ${neighbors} vecinos y hay ${rows} filas para entrenar. Reduce «Vecinos» a ${rows} o menos y vuelve a entrenar, o incorpora más datos de entrenamiento.`,
    };
  }
  if (/least populated class|n_classes|only one class/i.test(detail)) {
    return {
      title: "No hay suficientes ejemplos por clase",
      action: "Revisa la columna objetivo. Incluye más ejemplos de cada clase o ajusta la proporción de prueba antes de volver a entrenar.",
    };
  }
  return {
    title: "No se pudo completar la operación",
    action: "Revisa el conjunto de datos y la configuración del modelo. Si el problema continúa, comparte el ID del entrenamiento con soporte.",
  };
}

export function inferenceFailure(error) {
  if (error?.status === 401 || error?.status === 403) return "Vuelve a iniciar sesión y verifica que tengas acceso al modelo.";
  if (error?.status === 404) return "La versión seleccionada ya no está disponible. Vuelve a Modelos y selecciona otra versión.";
  if (error?.status === 413) return "El archivo es demasiado grande. Divídelo en archivos más pequeños y vuelve a intentarlo.";
  if (error?.status === 400 || error?.status === 422) return "Comprueba que el archivo sea CSV o XLSX, que tenga encabezados y que incluya las columnas de entrada del modelo.";
  if (error instanceof TypeError) return "No se pudo conectar con D-Science. Comprueba tu conexión y vuelve a intentarlo.";
  return "No se pudo procesar el archivo. Revisa que se pueda abrir y que tenga los encabezados del modelo. Si el error persiste, indica el modelo y la versión a soporte.";
}
