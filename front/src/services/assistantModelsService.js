const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

export async function listAssistantModels() {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/assistant/models`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await res.json();

  if (!res.ok || !data.ok) {
    throw new Error(data?.error || "Error obteniendo modelos");
  }

  return data;
}