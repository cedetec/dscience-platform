import React, { Component } from "react";
import "../../styles/chatWidget.css";

import ChatList from "./ChatList";
import ChatWindow from "./ChatWindow";
import FloatingChatButton from "./FloatingChatButton";

import { loadDscienceAuth } from "../../services/dscienceAuthBridge";
import {
  listAssistantChats,
  createAssistantChat,
  renameAssistantChat,
  listAssistantMessages,
} from "../../services/assistantHistoryService";
import { listAssistantModels } from "../../services/assistantModelsService";

function guestChat(id, title) {
  return { id, title };
}

function guestMessage(role, content) {
  return {
    id: `${role}-${Date.now()}-${Math.random()}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

const GUEST_CHATS = () => [
  guestChat("welcome", "Bienvenida"),
  guestChat("help", "Ayuda principal"),
];

const GUEST_MESSAGES = () => ({
  welcome: [
    guestMessage("user", "Hola, necesito ayuda"),
    guestMessage("assistant", "¡Hola! Soy tu asistente virtual. ¿En qué te puedo ayudar?"),
  ],
  help: [guestMessage("assistant", "Cuéntame el problema y te ayudo.")],
  prices: [guestMessage("assistant", "¿Sobre qué módulo quieres consultar?")],
});

class ChatWidget extends Component {
  constructor(props) {
    super(props);

    const { token, user } = loadDscienceAuth();
    const isAuthenticated = !!token;
    const userName = user?.name || user?.nombre || user?.email || "Invitado";

    this.state = {
      open: false,
      token: token || "",
      user: user || null,
      isAuthenticated,
      userName,
      models: [],
      model: "GPT-4o",
      chats: GUEST_CHATS(),
      activeChatId: "welcome",
      messagesByChat: GUEST_MESSAGES(),
    };
  }

  async componentDidMount() {
    window.addEventListener("storage", this.handleStorageChange);
    await this.loadModelsFromBackend();

    const { token, user } = loadDscienceAuth();
    if (token) {
      const userName = user?.name || user?.nombre || user?.email || "Usuario";
      this.setState({ token, user, isAuthenticated: true, userName }, () => {
        this.loadAllChatsFromDb();
      });
    }
  }

  componentWillUnmount() {
    window.removeEventListener("storage", this.handleStorageChange);
  }

  handleStorageChange = (e) => {
    if (e.key === "token" && e.newValue && !this.state.isAuthenticated) {
      const { token, user } = loadDscienceAuth();
      const userName = user?.name || user?.nombre || user?.email || "Usuario";
      this.setState({ token, user, isAuthenticated: true, userName }, () => {
        this.loadAllChatsFromDb();
      });
    }

    if (e.key === "token" && !e.newValue && this.state.isAuthenticated) {
      const keepModels = this.state.models;
      const keepModel = keepModels.length ? keepModels[0] : "GPT-4o";
      this.setState({
        token: "",
        user: null,
        isAuthenticated: false,
        userName: "Invitado",
        models: keepModels,
        model: keepModel,
        chats: GUEST_CHATS(),
        activeChatId: "welcome",
        messagesByChat: GUEST_MESSAGES(),
      });
    }
  };

  loadModelsFromBackend = async () => {
    try {
      const resp = await listAssistantModels();
      const names = (resp.models || []).map((m) => m.name);
      this.setState((prev) => {
        const nextModel = names.length
          ? names.includes(prev.model) ? prev.model : names[0]
          : prev.model;
        return { models: names, model: nextModel };
      });
    } catch (err) {
      console.error("loadModelsFromBackend:", err.message || err);
    }
  };

  loadAllChatsFromDb = async () => {
    try {
      const resp = await listAssistantChats();
      const mappedChats = (resp.chats || []).map((c) => ({ id: c._id, title: c.title }));

      const messagesByChat = {};
      await Promise.all(
        mappedChats.map(async (c) => {
          const r = await listAssistantMessages(c.id);
          messagesByChat[c.id] = (r.messages || []).map((m) => ({
            id: m._id,
            role: m.role,
            content: m.content,
            createdAt: m.createdAt,
          }));
        })
      );

      const firstChatId = mappedChats[0]?.id || null;
      this.setState({
        chats: mappedChats.length ? mappedChats : GUEST_CHATS(),
        activeChatId: firstChatId || "welcome",
        messagesByChat: mappedChats.length ? messagesByChat : GUEST_MESSAGES(),
      });
    } catch (err) {
      console.error("loadAllChatsFromDb:", err.message || err);
    }
  };

  toggleOpen = () => this.setState((prev) => ({ open: !prev.open }));
  close = () => this.setState({ open: false });

  goLogin = () => {
    const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?returnTo=${returnTo}`;
  };

  setActiveChat = (chatId) => this.setState({ activeChatId: chatId });
  setModel = (model) => this.setState({ model });

  setMessagesForActiveChat = (newMessages) => {
    this.setState((prev) => ({
      messagesByChat: {
        ...prev.messagesByChat,
        [prev.activeChatId]: newMessages,
      },
    }));
  };

  createNewChat = async () => {
    if (this.state.isAuthenticated) {
      try {
        const resp = await createAssistantChat("Nuevo chat");
        const chat = resp.chat;
        this.setState((prev) => ({
          chats: [{ id: chat._id, title: chat.title }, ...prev.chats],
          activeChatId: chat._id,
          messagesByChat: { ...prev.messagesByChat, [chat._id]: [] },
        }));
      } catch (err) {
        console.error("createAssistantChat:", err.message || err);
      }
      return;
    }

    const id = `chat_${Date.now()}`;
    this.setState((prev) => ({
      chats: [guestChat(id, "Nuevo chat"), ...prev.chats],
      activeChatId: id,
      messagesByChat: {
        ...prev.messagesByChat,
        [id]: [guestMessage("assistant", "Hola 👋 ¿en qué te ayudo?")],
      },
    }));
  };

  onRenameChat = async (chatId, title) => {
    const nextTitle = (title || "").trim();
    if (!nextTitle) return;

    this.setState((prev) => ({
      chats: prev.chats.map((c) => (c.id === chatId ? { ...c, title: nextTitle } : c)),
    }));

    if (!this.state.isAuthenticated) return;

    try {
      await renameAssistantChat(chatId, nextTitle);
    } catch (err) {
      console.error("renameAssistantChat:", err.message || err);
      await this.loadAllChatsFromDb();
    }
  };

  renderHeader() {
    const { isAuthenticated, userName } = this.state;

    return (
      <div className="chat-header chat-widget-header">
        <div className="chat-header-left">
          <span style={{ fontSize: 18 }}>✦</span>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span className="chat-header-title" style={{ fontWeight: 900 }}>Asistente</span>
            <span className="chat-header-sub">
              {isAuthenticated ? `Conectado como ${userName}` : "No has iniciado sesión"}
            </span>
          </div>
        </div>

        <div className="chat-header-actions">
          {!isAuthenticated && (
            <button className="chat-small-btn" onClick={this.goLogin}>Login</button>
          )}
          <button className="chat-close" onClick={this.close} title="Cerrar">✕</button>
        </div>
      </div>
    );
  }

  render() {
    const { open, chats, activeChatId, messagesByChat, model, models, isAuthenticated, userName } =
      this.state;

    return (
      <div className="chat-float-wrap">
        {!open && <FloatingChatButton onClick={this.toggleOpen} />}
        {open && (
          <div className="chat-panel chat-panel-column">
            {this.renderHeader()}
            <div className="chat-panel-body">
              <div className="chat-layout">
                <ChatList
                  chats={chats}
                  activeChatId={activeChatId}
                  onSelect={this.setActiveChat}
                  onNewChat={this.createNewChat}
                  onRenameChat={this.onRenameChat}
                />
                <ChatWindow
                  chatId={activeChatId}
                  model={model}
                  models={models}
                  messages={messagesByChat[activeChatId] || []}
                  onChangeModel={this.setModel}
                  onMessagesUpdate={this.setMessagesForActiveChat}
                  isAuthenticated={isAuthenticated}
                  userName={userName}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default ChatWidget;
