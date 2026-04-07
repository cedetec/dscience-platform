import React, { Component } from "react";

class LoginScreen extends Component {
  state = { email: "", password: "", error: "" };

  onSubmit = async (e) => {
    e.preventDefault();
    this.setState({ error: "" });
    const { email, password } = this.state;
    try {
      await this.props.onLogin(email.trim(), password);
    } catch (err) {
      this.setState({ error: err.message || "Error al iniciar sesión" });
    }
  };

  render() {
    const { onBack } = this.props;
    const { email, password, error } = this.state;

    return (
      <div className="login-full">
        <div className="login-full-header">
          <div className="login-title">Iniciar Sesión</div>
          <div className="login-header-actions">
            <button className="login-icon-btn" onClick={onBack} title="Volver">←</button>
            <button className="login-icon-btn" onClick={onBack} title="Cerrar">✕</button>
          </div>
        </div>

        <div className="login-full-body">
          <div className="login-card">
            <form onSubmit={this.onSubmit}>
              <input
                className="login-input"
                placeholder="Correo"
                type="email"
                value={email}
                onChange={(e) => this.setState({ email: e.target.value })}
              />
              <input
                className="login-input"
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => this.setState({ password: e.target.value })}
              />
              {error && <div className="login-error">{error}</div>}
              <button className="login-enter-btn" type="submit">
                Entrar
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default LoginScreen;
