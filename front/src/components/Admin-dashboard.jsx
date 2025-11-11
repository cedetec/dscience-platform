// src/components/Adm_dashboard.jsx
import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";
import Home from "./Sections-adm/Home";
import Usuarios from "./Sections-adm/Usuarios";
import Modelos from "./Sections-adm/Modelos";
import Archivos from "./Sections-adm/Archivos";
import Reportes from "./Sections-adm/Reportes";

function Adm_dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    const handleLogout = () => {
        
        console.log("Sesión cerrada");
        navigate("/");
    };
    

    const [selectedMenu, setSelectedMenu] = useState("home");

    const renderContent = () => {
        switch (selectedMenu) {
        case "home":
            return <Home />;
        case "usuarios":
            return <Usuarios />;
        case "modelos":
            return <Modelos />;
        case "archivos":
            return <Archivos />;
        case "reportes":
            return <Reportes />;
        default:
            return <Home />;
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
        setUser(JSON.parse(storedUser));
        }
    }, []);

    return (
        <div className="dashboard-container">
        {/* Sidebar */}
        <aside className="sidebar">
            <div className="profile">
                <div className="avatar">👤</div>
                <h4>{user ? user.nombre : "Cargando..."}</h4>
                <p>{user ? user.email : "Cargando..."}</p>
            </div>
            <ul className="menu">
                <li onClick={() => setSelectedMenu("home")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "home" ? "active" : ""}`}>🏠 Home</li>
                <li onClick={() => setSelectedMenu("usuarios")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "usuarios" ? "active" : ""}`}>👥 Usuarios</li>
                <li onClick={() => setSelectedMenu("modelos")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "modelos" ? "active" : ""}`}>🤖 Modelos</li>
                <li onClick={() => setSelectedMenu("archivos")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "archivos" ? "active" : ""}`}>📁 Archivos</li>
                <li onClick={() => setSelectedMenu("reportes")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "reportes" ? "active" : ""}`}>📊 Reportes</li>
                <li onClick={handleLogout} style={{ cursor: "pointer", color: "red" }}>
                    🚪 Cerrar sesión
                </li>
            </ul>
        </aside>
        <main className="main-dashboard">{renderContent()}</main>

        
        </div>
        
    );
}

export default Adm_dashboard;
