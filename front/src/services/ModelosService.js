const BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:3000/api") + "/modelos";

/**
 * Función Helper Genérica para leer Streams (Server-Sent Events)
 * Se conecta a Node.js, lee los chunks y reconstruye los JSONs.
 */
const streamRequest = async (endpoint, payload, onMessage, onError) => {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Intentamos leer el error del backend si viene en JSON
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error del servidor: ${response.statusText}`);
    }

    // --- MAGIA DEL STREAMING ---
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      // 1. Decodificar el chunk de bytes a texto
      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // 2. Procesar el buffer buscando separadores de SSE ("\n\n")
      // Los eventos vienen en formato: "data: {json}\n\n"
      const parts = buffer.split("\n\n");
      
      // El último fragmento puede estar incompleto, lo guardamos en el buffer para la siguiente vuelta
      buffer = parts.pop(); 

      for (const part of parts) {
        if (part.startsWith("data: ")) {
          const jsonStr = part.replace("data: ", "").trim();
          
          if (!jsonStr) continue;

          try {
            const data = JSON.parse(jsonStr);
            
            // Si el backend envía un error explícito dentro del stream
            if (data.status === 'error') {
                if (onError) onError(new Error(data.message));
                return; // Cortamos el flujo
            }

            // Notificamos al componente (React) con los datos frescos
            if (onMessage) onMessage(data);

          } catch (e) {
            console.error("Error parseando JSON del stream:", e, "Chunk:", jsonStr);
          }
        }
      }
    }

  } catch (error) {
    console.error("Error en petición de streaming:", error);
    if (onError) onError(error);
  }
};

// ==========================================
// MÉTODOS EXPORTABLES (Llaman a Node.js)
// ==========================================

/**
 * Ejecuta Clustering
 * URL Node: POST /api/modelos/clustering
 */
export const runClusteringStream = (config, onProgress, onError) => {
  return streamRequest("/clustering", config, onProgress, onError);
};

/**
 * Ejecuta Clasificación
 * URL Node: POST /api/modelos/classification
 */
export const runClassificationStream = (config, onProgress, onError) => {
  return streamRequest("/classification", config, onProgress, onError);
};

/**
 * Ejecuta Predicción
 * URL Node: POST /api/modelos/prediction
 */
export const runPredictionStream = (config, onProgress, onError) => {
  return streamRequest("/prediction", config, onProgress, onError);
};

/**
 * Ejecuta Optimización
 * URL Node: POST /api/modelos/optimization
 */
export const runOptimizationStream = (config, onProgress, onError) => {
  return streamRequest("/optimization", config, onProgress, onError);
};


/**
 * Guarda el modelo entrenado en el microservicio de IA y registra la versión en Postgres
 * 
 */
export const saveTrainedModel = async (payload) => {
  try {
    const response = await fetch(`${BASE_URL}/guardar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || data.error || "Error al guardar el modelo");
    }

    return data;
  } catch (error) {
    console.error("Error en saveTrainedModel:", error);
    throw error;
  }
};

/** Obtiene la lista de modelos disponibles desde el backend
 */

export const getModelos = async (tipo) => {
  try {

    const response = await fetch(`${BASE_URL}/disponibles?tipo=${tipo}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error("Error fetching modelos:", error);
    return [];
  }
};

/**
 * Realiza la inferencia usando un modelo guardado.
 * POST /api/modelos/inferir
 * @param {FormData} formData - Debe contener 'file' y 'version_id'
 */
export const inferirModelo = async (formData) => {
  try {
    // ⚠️ CAMBIO CRÍTICO: No poner headers 'Content-Type' aquí.
    // El navegador lo hace automático al detectar FormData.
    const response = await fetch(`${BASE_URL}/inferir`, {
      method: "POST",
      body: formData, 
    });

    // Añadir log para depuración
    console.log("Status respuesta inferencia:", response.status);

    const data = await response.json();
    console.log("Datos respuesta inferencia:", data); // Ver qué llega

    if (!response.ok) {
      throw new Error(data.msg || data.error || "Error en la inferencia");
    }

    return data; // Retorna { preview: [...], total_rows: N }
  } catch (error) {
    console.error("Error en inferirModelo:", error);
    throw error;
  }
};