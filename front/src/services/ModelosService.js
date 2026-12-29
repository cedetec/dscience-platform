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
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error del servidor: ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Se perdió la conexión antes de terminar. Vuelve a entrenar.");

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      const parts = buffer.split("\n\n");
      
      buffer = parts.pop(); 

      for (const part of parts) {
        if (part.startsWith("data: ")) {
          const jsonStr = part.replace("data: ", "").trim();
          
          if (!jsonStr) continue;

          try {
            const data = JSON.parse(jsonStr);
            
            if (data.status === 'error') {
                if (onError) onError(new Error(data.message));
                return; 
            }

            if (onMessage) onMessage(data);
            if (data.status === "completed") return;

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
 * Guarda el modelo entrenado en el microservicio de IA y registra la versión en Postgres
 * 
 */
export const saveTrainedModel = async (payload) => {
  try {
    const response = await fetch(`${BASE_URL}/guardar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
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

    const response = await fetch(`${BASE_URL}/disponibles?tipo=${tipo}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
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
 * @param {FormData} formData 
 */
export const inferirModelo = async (formData) => {
  const response = await fetch(BASE_URL + "/inferir", {
    method: "POST",
    body: formData,
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  if (!response.ok) {
    const error = new Error("No se pudo ejecutar la inferencia");
    error.status = response.status;
    throw error;
  }
  return response.json();
};

// ==========================================
// HISTORIAL DE ENTRENAMIENTOS (training_runs)
// ==========================================


export const getTrainingRuns = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.algoritmo && filters.algoritmo !== "all") params.set("algoritmo", filters.algoritmo);
  if (filters.status && filters.status !== "all") params.set("status", filters.status);

  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.q) params.set("q", filters.q);

  if (filters.limit != null) params.set("limit", String(filters.limit));
  if (filters.offset != null) params.set("offset", String(filters.offset));

  const res = await fetch(`${BASE_URL}/training-runs?${params.toString()}`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.msg || data.error || "Error cargando training runs");
  return data;
};

export const getTrainingRun = async (runId, signal) => {
  const res = await fetch(`${BASE_URL}/training-runs/${encodeURIComponent(runId)}`, { signal, headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.msg || data.error || "Error cargando training run");
  return data;
};


/**
 * Obtiene el historial de inferencias
 * GET /api/modelos/inferencias
 */
async function inferenceHistoryRequest(path, options = {}) {
  const response = await fetch(BASE_URL + path, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || "No se pudo consultar el historial de inferencias.");
  return data;
}

export function getHistorialInferencias(signal) {
  return inferenceHistoryRequest("/inferencias", { signal });
}

export function getDetalleInferencia(id, signal) {
  return inferenceHistoryRequest(`/inferencias/${id}/detalle`, { signal });
}

export function saveInferenceNote(id, note) {
  return inferenceHistoryRequest(`/inferencias/${id}/nota`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ execution_note: note }),
  });
}
export async function getComparableVersions(runId, signal) {
  const res = await fetch(`${BASE_URL}/training-runs/${encodeURIComponent(runId)}/versions`, {
    signal,
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  if (res.status === 401) throw new Error("Vuelve a iniciar sesión para consultar las versiones.");
  if (res.status === 403) throw new Error("Se requiere un perfil de investigador o administrador.");
  if (!res.ok) throw new Error("No se pudieron consultar las versiones guardadas.");
  return res.json();
}
