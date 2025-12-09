// Detecta la URL desde el .env (CRA usa REACT_APP_, Vite usa import.meta.env)
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

/**
 * Obtiene la lista de documentos disponibles (Ingesta)
 */
export const getDocumentos = async () => {
  const res = await fetch(`${BASE_URL}/ingesta/documentos`);
  if (!res.ok) throw new Error("Error al obtener la lista de documentos");
  return await res.json();
};

/**
 * Obtiene las columnas detectadas de un documento específico
 * (Llama al endpoint que creamos: /ingesta/documentos/:id/columnas)
 */
export const getColumnasDocumento = async (id) => {
  const res = await fetch(`${BASE_URL}/ingesta/documentos/${id}/columnas`);
  if (!res.ok) throw new Error("Error al analizar las columnas del documento");
  return await res.json();
};

/**
 * Envía la configuración para vectorizar el dataset
 */
export const procesarDataset = async (config) => {
  // config: { documento_id, config_name, target, drop_cols }
  const res = await fetch(`${BASE_URL}/preprocessing/procesar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || data.msg || "Error en el procesamiento");
  return data;
};