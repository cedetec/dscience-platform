// src/components/Login.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Style.css"; 

function Login() {
    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate(); 

    const handleSubmit = (e) => {
        e.preventDefault();
        if (/^\d{8}$/.test(password)) {
            setMensaje("✅ Ingreso exitoso");
            setTimeout(() => {navigate("/dashboard");}, 1000); 
        } else {
            setMensaje("❌ Ingreso fracasado: la clave debe tener 8 dígitos");
        }
    };

    return (
        <div className="login-container">
        <h2 className="text-center mb-4">Login tesis Médica</h2>
        <form onSubmit={handleSubmit} className="p-3 border rounded bg-light">
            <div className="mb-3">
                <input
                    type="text"
                    placeholder="Usuario"
                    className="form-control"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                />
            </div>
            <div className="mb-3">
            <input
                type="password"
                placeholder="Contraseña"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            </div>
            <button type="submit" className="btn btn-primary w-100">Iniciar sesión </button>
        </form>
        {mensaje && <p className="login-message text-center mt-3">{mensaje}</p>}
        </div>
    );
}

export default Login;
