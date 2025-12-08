/**
 * @file Login.jsx
 * @brief Pantalla de autenticación de usuarios.
 * @description Permite a los usuarios ingresar sus credenciales para acceder al sistema.
 * Gestiona la comunicación con la API de autenticación y el almacenamiento del token/usuario en local storage.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Style.css"; 

/**
 * @function Login
 * @brief Componente de formulario de inicio de sesión.
 * @returns {JSX.Element} Renderiza el formulario de login con validación y manejo de errores.
 */

function Login() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  /**
   * @function handleSubmit
   * @brief Procesa el envío del formulario.
   * @description Envía una petición POST a /api/auth/login. Si es exitosa, guarda el usuario
   * en localStorage y redirige al Dashboard.
   * @param {Event} e - Evento del formulario.
   */
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: usuario, password }),
      });
      const data = await res.json();
      if (data.ok) {
        setMensaje("✅ Ingreso exitoso");
        localStorage.setItem("user", JSON.stringify(data.user));
        setTimeout(() => navigate("/dashboard"), 1000);
      } else {
        setMensaje("❌ " + data.msg);
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      setMensaje("❌ Error al conectar con el servidor");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <img
            src="/logo192.png"
            alt="Logo"
            className="login-logo"
          />
          <h2>D-Science</h2>
          <p className="subtitle">Plataforma Médica - Acceso</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Correo electrónico"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-login">
            Iniciar sesión
          </button>
        </form>

        {mensaje && <p className="login-message">{mensaje}</p>}

        <footer className="login-footer">
          <small>© 2025 Plataforma D-Science · Universidad de Santiago de Chile</small>
        </footer>
      </div>
    </div>
  );
}

export default Login;
