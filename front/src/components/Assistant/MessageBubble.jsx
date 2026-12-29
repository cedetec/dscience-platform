import { Sparkles, User } from "lucide-react";
import React, { Component } from "react";

function formatAnswer(text, showSources) {
  if (!showSources) {
    text = text.replace(/[ \t]*\[U\d{2}\.\d{2}\]/g, "").trim();
  }
  // Keep numbered steps separate even when the model emits a single line.
  if (/^1\.\s/.test(text)) text = text.replace(/ +(?=\d+\.\s)/g, "\n");
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    index % 2 ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  );
}

class MessageBubble extends Component {
  renderThinking() {
    return (
      <div className="thinking">
        <span className="thinking-text">Pensando</span>
        <span className="thinking-dots" aria-hidden="true">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
        </span>
      </div>
    );
  }

  render() {
    const { role, content, sources, model, retrieval } = this.props;

    const setting = process.env.REACT_APP_SHOW_RAG_SOURCES;
    const showSources = setting ? setting === "true" : process.env.NODE_ENV === "development";
    const isUser = role === "user";
    const text = (content ?? "").toString();
    const isAssistant = !isUser;
    const showThinking = isAssistant && text.trim().length === 0;

    return (
      <div className={`msg-row ${isUser ? "user" : "assistant"}`}>
        {!isUser && <div className="avatar bot"><Sparkles size={16}/></div>}

        <div className={`bubble ${isUser ? "user" : "assistant"}`}>
          {showThinking ? this.renderThinking() : isAssistant ? formatAnswer(text, showSources) : text}
          {isAssistant && !showThinking && model && <small className="rag-model-used">Modelo {model}</small>}
          {showSources && isAssistant && sources?.length > 0 && (
            <div className="rag-citations" aria-label="Fuentes del manual de usuario">
              {retrieval === "reused" && <small>Fuentes del turno anterior</small>}
              {sources.map(source => (
                <details key={source.id}>
                  <summary>{source.id} · {source.title}</summary>
                  <small>{source.source}</small>
                  <p>{source.excerpt.replace(/\*\*/g, "").replace(/`/g, "")}</p>
                </details>
              ))}
            </div>
          )}
        </div>

        {isUser && <div className="avatar user"><User size={16}/></div>}
      </div>
    );
  }
}

export default MessageBubble;
