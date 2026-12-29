import React, { Component } from "react";
import "../../styles/chatWidget.css";

import ChatList from "./ChatList";
import ChatWindow from "./ChatWindow";
import { History, X } from "lucide-react";

import { loadDscienceAuth, subscribeDscienceSession } from "../../services/dscienceAuthBridge";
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

const WELCOME = "¡Hola! Soy el asistente de D-Science. Puedo ayudarte a cargar datos, entrenar modelos o consultar resultados. ¿En qué te ayudo?";
const OLD_WELCOME = "¡Hola! Soy tu asistente virtual. ¿En qué te puedo ayudar?";
const INITIAL_MESSAGE = { id: "dscience-initial-welcome", role: "assistant", content: WELCOME };
const GUEST_CHATS = () => [guestChat("welcome", "Bienvenida")];

function displayMessages(messages) {
  if (!messages?.length || messages[0].role === "user") {
    return [INITIAL_MESSAGE, ...(messages || [])];
  }
  const [first, ...rest] = messages;
  if (first.role === "assistant" && !first.model && first.content === OLD_WELCOME) {
    return [{ ...first, content: WELCOME }, ...rest];
  }
  return messages;
}

class ChatWidget extends Component {
  constructor(props) {
    super(props);

    const { token, user } = loadDscienceAuth();
    const isAuthenticated = Boolean(token && user);
    const userName = user?.name || user?.nombre || user?.email || "Invitado";

    this.state = {
      open: false,
      showHistory: false,
      token: token || "",
      user: user || null,
      isAuthenticated,
      userName,
      models: [],
      model: "",
      chats: GUEST_CHATS(),
      activeChatId: isAuthenticated ? null : "welcome",
      messagesByChat: {},
    };
  }

  componentDidMount() {
    this.unsubscribeSession = subscribeDscienceSession(this.syncSession);
    this.loadModelsFromBackend();
    if (this.state.isAuthenticated) this.loadAllChatsFromDb();
  }

  componentWillUnmount() {
    this.unsubscribeSession?.();
  }

  syncSession = () => {
    const { token, user } = loadDscienceAuth();
    if (token === this.state.token) return;
    const authenticated = Boolean(token && user);
    this.setState({
      token,
      user,
      isAuthenticated: authenticated,
      userName: authenticated ? (user.name || user.nombre || user.email || "Usuario") : "Invitado",
      chats: authenticated ? [] : GUEST_CHATS(),
      activeChatId: authenticated ? null : "welcome",
      messagesByChat: {},
    }, () => {
      if (authenticated) this.loadAllChatsFromDb();
    });
  };

  loadModelsFromBackend = async () => {
    try {
      const resp = await listAssistantModels();
      const names = (resp.models || []).map((m) => m.name);
      this.setState((prev) => {
        const nextModel = names.length
          ? names.includes(prev.model) ? prev.model : names[0]
          : "";
        return { models: names, model: nextModel };
      });
    } catch (err) {
      console.error("loadModelsFromBackend:", err.message || err);
    }
  };

  loadAllChatsFromDb = async () => {
    const token = this.state.token;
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
            sources: m.sources,
            indexRevision: m.indexRevision,
            retrieval: m.retrieval,
            model: m.model,
          }));
        })
      );

      if (this.state.token !== token) return;
      const firstChatId = mappedChats[0]?.id || null;
      this.setState({
        chats: mappedChats,
        activeChatId: firstChatId,
        messagesByChat,
      });
    } catch (err) {
      console.error("loadAllChatsFromDb:", err.message || err);
    }
  };

  toggleOpen = () => {
    if (!this.state.open) this.loadModelsFromBackend();
    this.setState((prev) => ({ open: !prev.open }));
  };
  close = () => this.setState({ open: false });

  goLogin = () => {
    const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?returnTo=${returnTo}`;
  };

  setActiveChat = (chatId) => this.setState({ activeChatId: chatId });
  setModel = (model) => this.setState({ model });

  setMessagesForChat = (chatId, token, newMessages) => {
    this.setState((prev) => prev.token !== token ? null : ({
      messagesByChat: {
        ...prev.messagesByChat,
        [chatId]: newMessages,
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
        [id]: [],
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
            <button className="chat-small-btn" onClick={this.goLogin}>Ingresar</button>
          )}
          <button className="chat-close" title="Conversaciones" aria-expanded={this.state.showHistory}
            onClick={() => this.setState(prev => ({ showHistory: !prev.showHistory }))}><History size={18}/></button>
          <button className="chat-close" onClick={this.close} title="Cerrar"><X size={18}/></button>
        </div>
      </div>
    );
  }

  render() {
    const { open, chats, activeChatId, messagesByChat, model, models, isAuthenticated, userName, token } =
      this.state;

    return (
      <div className="chat-float-wrap">

        {open && (
          <div className="chat-panel chat-panel-column">
            {this.renderHeader()}
            <div className="chat-panel-body">
              <div className="chat-layout">
                {this.state.showHistory && <ChatList
                  chats={chats}
                  activeChatId={activeChatId}
                  onSelect={id => { this.setActiveChat(id); this.setState({ showHistory: false }); }}
                  onNewChat={() => { this.createNewChat(); this.setState({ showHistory: false }); }}
                  onRenameChat={this.onRenameChat}
                />}
                <ChatWindow
                  chatId={activeChatId}
                  model={model}
                  models={models}
                  messages={displayMessages(messagesByChat[activeChatId])}
                  onChangeModel={this.setModel}
                  onMessagesUpdate={(updated) => this.setMessagesForChat(activeChatId, token, updated)}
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
