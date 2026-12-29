import express from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "./middlewares/auth.js";
import { askManual, getRagModels } from "../services/rag.service.js";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

const router = express.Router();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

function optionalAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;

  if (token) {
    try {
      req.user = jwt.verify(token, ACCESS_SECRET);
    } catch {
      return res.status(401).json({ msg: "La sesión expiró. Vuelve a iniciar sesión." });
    }
  }
  next();
}

function getUserId(req) {
  return req.user?.id || req.user?.sub || req.user?._id;
}

async function ensureDefaultChat(userId) {
  const exists = await Chat.exists({ userId });
  if (exists) return;

  await Chat.create({ userId, title: "Bienvenida" });
}

router.get("/models", async (_req, res) => {
  try {
    const models = await getRagModels();
    return res.json({ ok: true, models });
  } catch (error) {
    console.error("assistant/models error:", error.message);
    return res.status(503).json({ ok: false, error: "No hay acceso al catálogo de modelos." });
  }
});

router.post("/chat", optionalAuth, async (req, res) => {
  try {
    const { model, message, history = [], chatId } = req.body;

    if (typeof model !== "string" || typeof message !== "string" || !message.trim() || message.length > 1600) {
      return res.status(400).json({ ok: false, msg: "Selecciona un modelo y escribe una pregunta de hasta 1600 caracteres." });
    }

    const userId = getUserId(req);
    let previousQuestion, previousIds, previousRevision;
    if (userId && chatId) {
      if (!(await Chat.exists({ _id: chatId, userId }))) {
        return res.status(404).json({ ok: false, error: "Chat no encontrado" });
      }
      const previous = await Message.find({ chatId }).sort({ createdAt: -1, _id: -1 })
        .limit(2).select("role content sources indexRevision");
      if (previous[0]?.role === "assistant" && previous[1]?.role === "user") {
        previousQuestion = previous[1].content;
        previousIds = previous[0].sources?.map(source => source.id);
        previousRevision = previous[0].indexRevision;
      } else if (previous[0]?.role === "user") {
        previousQuestion = previous[0].content;
      }
    } else if (!userId && Array.isArray(history)) {
      const previous = history.at(-1);
      const question = previous?.role === "assistant" ? history.at(-2) : previous;
      if (question?.role === "user" && typeof question.content === "string") {
        previousQuestion = question.content;
        if (previous?.role === "assistant") {
          previousIds = Array.isArray(previous.sourceIds) ? previous.sourceIds.slice(0, 4) : undefined;
          previousRevision = previous.indexRevision;
        }
      }
    }

    const answer = await askManual({
      model, message: message.trim(), previousQuestion: previousQuestion?.slice(-320),
      previousIds, indexRevision: previousRevision,
    });
    const { reply, sources, index_revision: indexRevision, retrieval } = answer;
    if (!userId) {
      return res.json({ ok: true, chatId: chatId || null, reply, sources, model: answer.model, indexRevision, retrieval,
        userMessage: null, assistantMessage: null });
    }

    let realChatId = chatId;
    if (!realChatId) {
      const chat = await Chat.create({ userId, title: message.trim().slice(0, 40) });
      realChatId = chat._id;
    }

    const userMessage = await Message.create({
      chatId: realChatId,
      role: "user",
      content: message.trim(),
    });

    const assistantMessage = await Message.create({
      chatId: realChatId,
      role: "assistant",
      content: reply,
      sources,
      model: answer.model,
      indexRevision, retrieval,
    });

    await Chat.updateOne({ _id: realChatId }, { $set: { updatedAt: new Date() } });

    return res.json({
      ok: true,
      chatId: realChatId,
      reply: assistantMessage.content,
      sources,
      model: answer.model,
      indexRevision, retrieval,
      userMessage,
      assistantMessage,
    });
  } catch (error) {
    console.error("assistant/chat error:", error.message);
    const upstream = error.response?.status;
    if (upstream === 400 || upstream === 503) {
      return res.status(upstream).json({ ok: false, msg: error.response.data.msg });
    }
    return res.status(503).json({ ok: false, msg: "No se pudo consultar el manual. Intenta de nuevo." });
  }
});

router.use(requireAuth);

router.get("/chats", async (req, res) => {
  try {
    const userId = getUserId(req);
    await ensureDefaultChat(userId);

    const chats = await Chat.find({ userId })
      .sort({ updatedAt: -1 })
      .select("_id title createdAt updatedAt");

    return res.json({ ok: true, chats });
  } catch (error) {
    console.error("assistant/chats error:", error.message);
    return res.status(500).json({ ok: false, error: "Error listando chats" });
  }
});

router.post("/chats", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { title } = req.body;

    const chat = await Chat.create({
      userId,
      title: title?.trim() || "Nuevo chat",
    });

    return res.json({ ok: true, chat });
  } catch (error) {
    console.error("assistant/create chat error:", error.message);
    return res.status(500).json({ ok: false, error: "Error creando chat" });
  }
});

router.patch("/chats/:chatId", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { chatId } = req.params;
    const { title } = req.body;

    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId },
      { title: (title || "Nuevo chat").trim() },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({ ok: false, error: "Chat no encontrado" });
    }

    return res.json({ ok: true, chat });
  } catch (error) {
    console.error("assistant/rename chat error:", error.message);
    return res.status(500).json({ ok: false, error: "Error renombrando chat" });
  }
});

router.get("/messages/:chatId", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { chatId } = req.params;

    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) {
      return res.status(404).json({ ok: false, error: "Chat no encontrado" });
    }

    const messages = await Message.find({ chatId }).sort({ createdAt: 1 });

    return res.json({ ok: true, messages });
  } catch (error) {
    console.error("assistant/messages error:", error.message);
    return res.status(500).json({ ok: false, error: "Error listando mensajes" });
  }
});

export default router;
