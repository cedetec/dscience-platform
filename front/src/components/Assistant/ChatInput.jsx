import { ArrowUp } from "lucide-react";
import React, { Component } from "react";

class ChatInput extends Component {
  state = { text: "" };

  submit = (e) => {
    e.preventDefault();
    const { onSend } = this.props;
    const { text } = this.state;
    if (!text.trim()) return;

    onSend(text);
    this.setState({ text: "" });
  };

  render() {
    const { disabled, placeholder } = this.props;
    const { text } = this.state;

    return (
      <form onSubmit={this.submit} className="input-row">
        <input
          className="chat-text"
          placeholder={placeholder || "Escribe un mensaje..."}
          value={text}
          maxLength={1600}
          disabled={disabled}
          onChange={(e) => this.setState({ text: e.target.value })}
        />
        <button className="send-btn" disabled={disabled} title="Enviar" type="submit">
          <ArrowUp size={18}/>
        </button>
      </form>
    );
  }
}

export default ChatInput;
