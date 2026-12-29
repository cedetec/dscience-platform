import React, { Component } from "react";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { sendAssistantMessage } from "../../services/assistantChatService";

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

class ChatWindow extends Component {
  state = { sending: false };

  onSend = async (text) => {
    const { model, messages, onMessagesUpdate, chatId } = this.props;
    const clean = (text || "").trim();
    if (!clean || !model || this.state.sending) return;

    const userMsg = { id: makeId(), role: "user", content: clean };
    const assistantMsg = { id: makeId(), role: "assistant", content: "" };
    const withThinking = [...messages, userMsg, assistantMsg];

    onMessagesUpdate(withThinking);
    this.setState({ sending: true });

    try {
      const resp = await sendAssistantMessage({
        model,
        message: clean,
        history: messages.slice(-2).map((m) => ({
          role: m.role, content: m.content?.slice(-320), sourceIds: m.sources?.map(source => source.id),
          indexRevision: m.indexRevision,
        })),
        chatId,
      });

      const reply = resp.reply || "";
      const finalId = resp?.assistantMessage?._id || assistantMsg.id;

      onMessagesUpdate([
        ...withThinking.slice(0, -1),
        { ...assistantMsg, id: finalId, content: reply, sources: resp.sources, model: resp.model, indexRevision: resp.indexRevision, retrieval: resp.retrieval },
      ]);
    } catch (err) {
      console.error("ChatWindow.onSend:", err.message || err);
      onMessagesUpdate([
        ...withThinking.slice(0, -1),
        { ...assistantMsg, content: err.message || "Ocurrió un error al consultar el asistente." },
      ]);
    } finally {
      this.setState({ sending: false });
    }
  };

  render() {
    const { model, models = [], onChangeModel, messages, isAuthenticated } = this.props;
    const { sending } = this.state;

    return (
      <div className="chat-main">
        <ChatMessages messages={messages} />

        <div className="chat-footer">
          <div className="model-pill">
            <span className="model-icon">⚙</span>
            <span className="model-label">Modelo</span>
            <div className="model-select">
              <select aria-label="Modelo de lenguaje" value={model} disabled={sending || !models.length}
                onChange={(e) => onChangeModel(e.target.value)}>
                {models.length ? models.map(name => <option key={name} value={name}>{name}</option>) :
                  <option value="">Sin modelos disponibles</option>}
              </select>
            </div>
          </div>

          <ChatInput
            disabled={sending || !model}
            onSend={this.onSend}
            placeholder={isAuthenticated ? "Escribe un mensaje..." : "Escribe un mensaje"}
          />

          {!isAuthenticated && (
            <div className="chat-guest-notice">
              Modo invitado: si recargas la página se pierde el chat.
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default ChatWindow;
