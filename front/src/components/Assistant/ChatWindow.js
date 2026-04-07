import React, { Component } from "react";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { sendAssistantMessage } from "../../services/assistantChatService";

const TYPE_DELAY_MS = 18;
const CHUNK = 2;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

class ChatWindow extends Component {
  state = { sending: false };

  onSend = async (text) => {
    const { model, messages, onMessagesUpdate, chatId, isAuthenticated } = this.props;
    const clean = (text || "").trim();
    if (!clean || this.state.sending) return;

    const userMsg = { id: makeId(), role: "user", content: clean };
    const assistantMsg = { id: makeId(), role: "assistant", content: "" };
    const withThinking = [...messages, userMsg, assistantMsg];

    onMessagesUpdate(withThinking);
    this.setState({ sending: true });

    try {
      const resp = await sendAssistantMessage({
        model,
        message: clean,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        chatId,
      });

      const reply = resp.reply || "";
      const finalId = resp?.assistantMessage?._id || assistantMsg.id;

      for (let i = CHUNK; i <= reply.length; i += CHUNK) {
        const partial = reply.slice(0, i);
        onMessagesUpdate([
          ...withThinking.slice(0, -1),
          { ...assistantMsg, content: partial },
        ]);
        await sleep(TYPE_DELAY_MS);
      }

      onMessagesUpdate([
        ...withThinking.slice(0, -1),
        { ...assistantMsg, id: finalId, content: reply },
      ]);
    } catch (err) {
      console.error("ChatWindow.onSend:", err.message || err);
      onMessagesUpdate([
        ...withThinking.slice(0, -1),
        { ...assistantMsg, content: "Ocurrió un error al consultar el asistente." },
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
              <select value={model} onChange={(e) => onChangeModel(e.target.value)}>
                {models.length ? (
                  models.map((m) => (
                    <option key={m} value={m}>
                      {m.replace(/:latest$/i, "")}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="GPT-4o">GPT-4o</option>
                    <option value="Mistral">Mistral</option>
                    <option value="Qwen">Qwen</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <ChatInput
            disabled={sending}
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
