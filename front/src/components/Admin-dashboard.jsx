/**
 * @file Adm_dashboard.jsx
 * @brief Panel de administración del sistema D-Science.
 * @description Vista exclusiva para usuarios con rol de administrador.
 * Permite la gestión CRUD de usuarios, supervisión de modelos de IA,
 * gestión de archivos del sistema y visualización de reportes globales.
 */

import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";
import Home from "./Sections-adm/Home";
import Usuarios from "./Sections-adm/Usuarios";
import Ingesta from "./Sections-adm/Ingesta";
import Modelos from "./Sections-adm/Modelos";
import Archivos from "./Sections-adm/Archivos";
import Reportes from "./Sections-adm/Reportes";
import Prediction from "./Sections-adm/Prediccion";
import Optimzation from "./Sections-adm/Optimizacion";
import Clustering from "./Sections-adm/Clustering";
import Clasication from "./Sections-adm/Clasificacion";
import ComputerVision from "./Sections-adm/ComputerVision";

/**
 * @function Adm_dashboard
 * @brief Contenedor principal para la interfaz de administración.
 * @details Implementa un menú lateral específico para tareas de mantenimiento y gestión.
 * - **Usuarios:** Alta y baja de cuentas.
 * - **Modelos:** Entrenamiento y monitoreo de algoritmos.
 * - **Archivos:** Gestión del Data Lake o almacenamiento.
 * @returns {JSX.Element} Renderiza el layout del dashboard administrativo.
 */
function Adm_dashboard() {
    const navigate = useNavigate();
    
    /** @brief Estado para almacenar datos del administrador logueado. */
    const [user, setUser] = useState(null);

    /**
     * @function handleLogout
     * @brief Cierra la sesión del administrador.
     * @description Redirige al inicio de la aplicación pública.
     */
    const handleLogout = () => {
        console.log("Sesión cerrada");
        navigate("/");
    };
    
    /** * @brief Estado que controla el módulo administrativo visible. 
     * @default "home"
     */
    const [selectedMenu, setSelectedMenu] = useState("home");

    /**
     * @function renderContent
     * @brief Switch para renderizar los componentes de administración.
     * @returns {JSX.Element} El componente de la sección administrativa seleccionada.
     */
    const renderContent = () => {
        switch (selectedMenu) {
        case "home":
            return <Home />;
        case "usuarios":
            return <Usuarios />;
        case "ingesta":
            return <Ingesta />;
        case "modelos":
            return <Modelos />;
        case "archivos":
            return <Archivos />;
        case "reportes":
            return <Reportes />;
        case "prediction":
            return <Prediction />;
        case "optimization":
            return <Optimzation />;
        case "clustering":
            return <Clustering />;
        case "clasification":
            return <Clasication />;
        case "computervision":
            return <ComputerVision />;
        default:
            return <Home />;
        }
    };

    /**
     * @effect CargarAdmin
     * @brief Verifica y carga la sesión del administrador desde LocalStorage.
     */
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
                <li onClick={() => setSelectedMenu("ingesta")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "ingesta" ? "active" : ""}`}>📥 Ingresar Doc.</li>
                <li onClick={() => setSelectedMenu("archivos")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "archivos" ? "active" : ""}`}>📁 Archivos</li>
                <li onClick={() => setSelectedMenu("optimization")} className={`cursor-pointer hover:text-blue-300" ${selectedMenu === "optimization" ? "active" : ""}`}>⚙️ Optimización</li>
                <li onClick={() => setSelectedMenu("prediction")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "prediction" ? "active" : ""}`}>🔮 Predicción</li>
                <li onClick={() => setSelectedMenu("clustering")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "clustering" ? "active" : ""}`}>🧩 Clustering</li>
                <li onClick={() => setSelectedMenu("clasification")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "clasification" ? "active" : ""}`}>🏷️ Clasificación</li>
                <li onClick={() => setSelectedMenu("computervision")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "computervision" ? "active" : ""}`}>📷 Visión Computacional</li>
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