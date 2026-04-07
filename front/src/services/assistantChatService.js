const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

export async function sendAssistantMessage({ model, message, history = [], chatId }) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/assistant/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      model,
      message,
      history,
      chatId,
    }),
  });

  const data = await res.json();

  if (!res.ok || !data.ok) {
    throw new Error(data?.msg || data?.error || "Error enviando mensaje");
  }

  return data;
}