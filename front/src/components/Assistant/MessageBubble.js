import React, { Component } from "react";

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
    const { role, content } = this.props;

    const isUser = role === "user";
    const text = (content ?? "").toString();
    const isAssistant = !isUser;
    const showThinking = isAssistant && text.trim().length === 0;

    return (
      <div className={`msg-row ${isUser ? "user" : "assistant"}`}>
        {!isUser && <div className="avatar bot">🤖</div>}

        <div className={`bubble ${isUser ? "user" : "assistant"}`}>
          {showThinking ? this.renderThinking() : text}
        </div>

        {isUser && <div className="avatar user">👤</div>}
      </div>
    );
  }
}

export default MessageBubble;
