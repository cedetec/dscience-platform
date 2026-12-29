import React, { Component } from "react";

class FloatingChatButton extends Component {
  render() {
    const { onClick } = this.props;
    return (
      <button className="chat-float-btn" onClick={onClick} title="Abrir chat">
        <span>✦</span>
      </button>
    );
  }
}

export default FloatingChatButton;
