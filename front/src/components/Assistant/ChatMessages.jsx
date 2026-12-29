import React, { Component, createRef } from "react";
import MessageBubble from "./MessageBubble";

class ChatMessages extends Component {
  endRef = createRef();

  componentDidUpdate() {
    if (this.endRef.current) {
      this.endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }

  render() {
    const { messages } = this.props;

    return (
      <div className="chat-messages">
        {messages.map(m => (
          <MessageBubble key={m.id} role={m.role} content={m.content} sources={m.sources} model={m.model} retrieval={m.retrieval} />
        ))}
        <div ref={this.endRef} />
      </div>
    );
  }
}

export default ChatMessages;
