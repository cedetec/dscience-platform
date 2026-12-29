import axios from "axios";

const baseURL = process.env.RAG_URL || "http://rag:8011";
const rag = axios.create({ baseURL, timeout: 125000 });

export async function getRagModels() {
  const { data } = await rag.get("/internal/models", { timeout: 15000 });
  return data.models;
}

export async function askManual({ model, message, previousQuestion, previousIds, indexRevision }) {
  const { data } = await rag.post("/internal/answer", {
    model,
    message,
    previous_question: previousQuestion,
    previous_ids: previousIds,
    index_revision: indexRevision,
  });
  return data;
}
