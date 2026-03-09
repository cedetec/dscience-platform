const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

/**
 * Sube un archivo individual al servidor.
 * @param {File} file - El objeto File a subir.
 * @param {number} usuarioId - ID del usuario administrador.
 * @returns {Promise} - Respuesta del servidor.
 */
export const uploadFileService = async (file, usuarioId = 1) => {
  const formData = new FormData();
  formData.append("file", file); 
  formData.append("usuario_id", usuarioId);
  const token = localStorage.getItem("token") || "";
  try {
    const response = await fetch(`${BASE_URL}/ingesta/upload`, {
      method: "POST",
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || data.error || "Error desconocido al subir archivo");
    }

    return data;
  } catch (error) {
    console.error(`Error subiendo ${file.name}:`, error);
    throw error;
  }
};