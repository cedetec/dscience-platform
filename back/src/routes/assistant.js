import express from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "./middlewares/auth.js";
import { replyWithOllama, listOllamaModels } from "../services/ollama.service.js";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

const router = express.Router();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

function optionalAuth(req, _res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;

  if (token) {
    try {
      req.user = jwt.verify(token, ACCESS_SECRET);
    } catch {
      req.user = null;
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

  const chat = await Chat.create({
    userId,
    title: "Bienvenida",
  });

  await Message.insertMany([
    {
      chatId: chat._id,
      role: "assistant",
      content: "¡Hola! Soy tu asistente virtual. ¿En qué te puedo ayudar?",
    },
  ]);
}

router.get("/models", async (_req, res) => {
  try {
    const models = await listOllamaModels();
    return res.json({ ok: true, models });
  } catch (error) {
    console.error("assistant/models error:", error.message);
    return res.status(500).json({ ok: false, error: "Error obteniendo modelos" });
  }
});

router.post("/chat", optionalAuth, async (req, res) => {
  try {
    const { model, message, history = [], chatId } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({ ok: false, msg: "Falta message" });
    }

    const reply = await replyWithOllama({ model, message, history });

    const userId = getUserId(req);

    if (!userId) {
      return res.json({
        ok: true,
        chatId: chatId || null,
        reply: reply || "No se obtuvo respuesta del modelo.",
        userMessage: null,
        assistantMessage: null,
      });
    }

    let realChatId = chatId;

    if (!realChatId) {
      const chat = await Chat.create({
        userId,
        title: message.trim().slice(0, 40) || "Nuevo chat",
      });
      realChatId = chat._id;
    }

    const chat = await Chat.findOne({ _id: realChatId, userId });
    if (!chat) {
      return res.status(404).json({ ok: false, error: "Chat no encontrado" });
    }

    const userMessage = await Message.create({
      chatId: realChatId,
      role: "user",
      content: message.trim(),
    });

    const assistantMessage = await Message.create({
      chatId: realChatId,
      role: "assistant",
      content: reply || "No se obtuvo respuesta del modelo.",
    });

    await Chat.updateOne({ _id: realChatId }, { $set: { updatedAt: new Date() } });

    return res.json({
      ok: true,
      chatId: realChatId,
      reply: assistantMessage.content,
      userMessage,
      assistantMessage,
    });
  } catch (error) {
    console.error("assistant/chat error:", error.message);
    return res.status(500).json({ ok: false, msg: "Error en asistente" });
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
