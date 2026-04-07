import axios from "axios";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://ollama:11434";

function normalizeModel(model) {
  const value = (model || "").trim();

  const aliases = {
    "GPT-4o": "llama3.2:latest",
    "GPT-4 Turbo": "llama3.2:latest",
    "Llama 3": "llama3.2:latest",
    "Mistral": "mistral:latest",
    "Qwen": "qwen2.5:latest",
  };

  return aliases[value] || value || "llama3.2:latest";
}

function buildMessages(history = [], message = "") {
  const cleanHistory = Array.isArray(history)
    ? history
        .filter((m) => m && m.role && typeof m.content === "string")
        .map((m) => ({
          role: m.role,
          content: m.content,
        }))
    : [];

  const userText = message.trim();
  const last = cleanHistory[cleanHistory.length - 1];

  if (
    userText &&
    !(last?.role === "user" && (last?.content || "").trim() === userText)
  ) {
    cleanHistory.push({
      role: "user",
      content: userText,
    });
  }

  return cleanHistory;
}

export async function replyWithOllama({ model, message, history = [] }) {
  const realModel = normalizeModel(model);
  const messages = buildMessages(history, message);

  const { data } = await axios.post(
    `${OLLAMA_URL}/api/chat`,
    {
      model: realModel,
      stream: false,
      messages,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 1000 * 120,
    }
  );

  return data?.message?.content || "";
}

export async function listOllamaModels() {
  const { data } = await axios.get(`${OLLAMA_URL}/api/tags`, {
    timeout: 1000 * 30,
  });

  return data?.models || [];
}