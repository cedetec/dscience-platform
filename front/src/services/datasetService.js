// front/src/services/datasetService.js

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

// Función helper para que siempre traiga el token actual
const getToken = () => localStorage.getItem("token") || "";

/**
 * Obtiene la lista de documentos que ya pasaron por ingestión y preprocesamiento.
 * Endpoint: GET /api/ingesta/documentosprocesados
 */
export const getDocumentosProcesados = async () => {
  try {
    const res = await fetch(`${BASE_URL}/ingesta/documentosprocesados`, {
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${getToken()}` 
      }
    });
    
    if (!res.ok) {
        throw new Error(`Error ${res.status}: No se pudieron obtener los documentos`);
    }
    return await res.json();
  } catch (error) {
    console.error("Error en datasetService:", error);
    throw error;
  }
};