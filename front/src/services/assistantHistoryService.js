const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function listAssistantChats() {
  const res = await fetch(`${API_URL}/assistant/chats`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data?.error || "Error listando chats");
  return data;
}

export async function createAssistantChat(title = "Nuevo chat") {
  const res = await fetch(`${API_URL}/assistant/chats`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ title }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data?.error || "Error creando chat");
  return data;
}

export async function renameAssistantChat(chatId, title) {
  const res = await fetch(`${API_URL}/assistant/chats/${chatId}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ title }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data?.error || "Error renombrando chat");
  return data;
}

export async function listAssistantMessages(chatId) {
  const res = await fetch(`${API_URL}/assistant/messages/${chatId}`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data?.error || "Error listando mensajes");
  return data;
}