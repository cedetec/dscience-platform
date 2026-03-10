/**
 * @file Login.jsx
 * @brief Pantalla de autenticación utilizando estilos globales (Style.css).
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Style.css"; 

// Configuración de la API
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

function Login() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState(null); 
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  // Redirección automática si el usuario ya está autenticado
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: usuario, password }),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        setMensaje({ tipo: "exito", texto: "✅ Credenciales verificadas. Ingresando..." });
        
        // Guardar sesión
        localStorage.setItem("user", JSON.stringify(data.user));
        if (data.token) localStorage.setItem("token", data.token);

        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        setMensaje({ tipo: "error", texto: "❌ " + (data.msg || "Credenciales incorrectas") });
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error:", error);
      setMensaje({ tipo: "error", texto: "⚠️ Error de conexión con el servidor" });
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        
        {/* Encabezado */}
        <div className="login-header">
          <img
            src="/logo192.png"
            alt="Logo D-Science"
            className="login-logo"
          />
          <h2>D-Science</h2>
          <p className="subtitle">Plataforma de Investigación - Acceso</p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn-login" 
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.7 : 1, cursor: isLoading ? 'wait' : 'pointer' }}
          >
            {isLoading ? "Verificando..." : "Iniciar sesión"}
          </button>
        </form>

        {/* Mensajes de Feedback */}
        {mensaje && (
          <p className="login-message" style={{ color: mensaje.tipo === 'error' ? '#dc2626' : '#16a34a' }}>
            {mensaje.texto}
          </p>
        )}

        {/* Footer */}
        <footer className="login-footer">
          <small>© {new Date().getFullYear()} Plataforma D-Science</small>
          <small>Universidad de Santiago de Chile</small>
        </footer>
      </div>
    </div>
  );
}

export default Login;