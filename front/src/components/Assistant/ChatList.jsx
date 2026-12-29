import React, { Component } from "react";

class ChatList extends Component {
  state = {
    editingChatId: null,
    draftTitle: ""
  };

  componentDidUpdate(prevProps, prevState) {
    if (
      prevState.editingChatId !== this.state.editingChatId &&
      this.state.editingChatId &&
      this.inputRef
    ) {
      this.inputRef.focus();
      this.inputRef.select();
    }
  }

  startEdit = (e, chat) => {
    e.stopPropagation();
    this.setState({
      editingChatId: chat.id,
      draftTitle: chat.title || "Nuevo chat"
    });
  };

  cancelEdit = () => {
    this.setState({ editingChatId: null, draftTitle: "" });
  };

  commitEdit = async () => {
    const { editingChatId, draftTitle } = this.state;
    const title = (draftTitle || "").trim();

    if (!editingChatId) return;
    if (!title) {
      this.cancelEdit();
      return;
    }

    try {
      if (this.props.onRenameChat) {
        await this.props.onRenameChat(editingChatId, title);
      }
    } finally {
      this.cancelEdit();
    }
  };

  onKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      await this.commitEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      this.cancelEdit();
    }
  };

  render() {
    const { chats, activeChatId, onSelect, onNewChat } = this.props;
    const { editingChatId, draftTitle } = this.state;

    return (
      <div className="chat-list">
        <button className="chat-new-btn" onClick={onNewChat}>
          Nuevo Chat
        </button>

        <div className="chat-section-title">Mis conversaciones</div>

        {chats.map((c) => {
          const isActive = c.id === activeChatId;
          const isEditing = c.id === editingChatId;

          return (
            <div
              key={c.id}
              className={`chat-item ${isActive ? "active" : ""}`}
              onClick={() => !isEditing && onSelect(c.id)}
            >
              <div className="chat-item-title">
                {!isEditing ? (
                  <span className="chat-item-title-text" title={c.title}>
                    {c.title}
                  </span>
                ) : (
                  <input
                    ref={(el) => (this.inputRef = el)}
                    className="chat-rename-input"
                    value={draftTitle}
                    onChange={(e) => this.setState({ draftTitle: e.target.value })}
                    onKeyDown={this.onKeyDown}
                    onBlur={this.commitEdit}
                  />
                )}
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  className="chat-edit-icon"
                  title="Renombrar"
                  onClick={(e) => this.startEdit(e, c)}
                >
                  ✎
                </button>
              ) : (
                <button
                  type="button"
                  className="chat-edit-icon"
                  title="Cancelar (ESC)"
                  onClick={(e) => {
                    e.stopPropagation();
                    this.cancelEdit();
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  }
}

export default ChatList;
