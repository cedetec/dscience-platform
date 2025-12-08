/**
 * @file Dashboard.jsx
 * @brief Contenedor principal del panel de control privado.
 * @description Este componente actúa como el "Layout" principal para usuarios autenticados.
 * Implementa un patrón de navegación por pestañas (SideBar) que renderiza dinámicamente
 * los módulos funcionales (Ingesta, Modelos, Gráficos) sin recargar la página.
 */

// src/components/Dashboard.jsx
import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";
import Home from "./Sections/Home";
import YourWork from "./Sections/YourWork";
import Ingesta from "./Sections/Ingesta";
import Optimzation from "./Sections/Optimizacion";
import Prediction from "./Sections/Prediccion";
import Clustering from "./Sections/Clustering";
import Clasication from "./Sections/Clasificacion";
import Messages from "./Sections/Messages";
import Notifications from "./Sections/Notifications";
import Graph from "./Sections/Graph";

/**
 * @function Dashboard
 * @brief Componente padre del sistema tras el login.
 * @details
 * - Carga la información del usuario persistida en LocalStorage.
 * - Gestiona el estado 'selectedMenu' para alternar la vista principal.
 * - Provee la barra lateral de navegación y el área de contenido principal.
 * @returns {JSX.Element} Estructura completa del Dashboard (Sidebar + Main).
 */

function Dashboard() {
    const navigate = useNavigate(); // hook para navegar
    
    /** * @state user 
     * @brief Almacena el objeto de usuario recuperado del almacenamiento local.
     */
    const [user, setUser] = useState(null);

    /** * @state selectedMenu 
     * @brief Controla qué componente se renderiza en el área principal.
     * @default "home"
     */
    const [selectedMenu, setSelectedMenu] = useState("home");

    /**
     * @function handleLogout
     * @brief Cierra la sesión del usuario.
     * @description (Nota: Aquí podrías agregar la limpieza del localStorage en el futuro).
     * Redirige al usuario a la página de inicio/login.
     */
    const handleLogout = () => {
        console.log("Sesión cerrada");
        // localStorage.removeItem("user"); // Recomendación: Descomentar esto para limpiar sesión real
        navigate("/"); 
    };

    /**
     * @function renderContent
     * @brief Renderizador condicional de secciones.
     * @description Evalúa el estado 'selectedMenu' y devuelve el componente correspondiente.
     * @returns {JSX.Element} El componente de la sección seleccionada (Ej: <Ingesta />, <Prediction />).
     */
    const renderContent = () => {
        switch (selectedMenu) {
        case "home":
            return <Home />;
        case "work":
            return <YourWork />;
        case "ingesta":
            return <Ingesta />;
        case "optimization":
            return <Optimzation />;
        case "prediction":
            return <Prediction />;
        case "clustering":
            return <Clustering />;
        case "clasification":
            return <Clasication />;
        case "messages":
            return <Messages />;
        case "notifications":
            return <Notifications />;
        case "graph":
            return <Graph />;
        default:
            return <Home />;
        }
    };

    /**
     * @effect CargarUsuario
     * @brief Recupera la sesión al montar el componente.
     * Evita que el usuario pierda sus datos al refrescar la página (siempre que estén en localStorage).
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
                <li onClick={() => setSelectedMenu("work")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "work" ? "active" : ""}`}>💼 Tu trabajo</li>
                <li onClick={() => setSelectedMenu("ingesta")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "ingesta" ? "active" : ""}`}>📥 Ingresar Doc.</li>
                <li onClick={() => setSelectedMenu("optimization")} className={`cursor-pointer hover:text-blue-300" ${selectedMenu === "optimization" ? "active" : ""}`}>⚙️ Optimización</li>
                <li onClick={() => setSelectedMenu("prediction")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "prediction" ? "active" : ""}`}>🔮 Predicción</li>
                <li onClick={() => setSelectedMenu("clustering")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "clustering" ? "active" : ""}`}>🧩 Clustering</li>
                <li onClick={() => setSelectedMenu("clasification")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "clasification" ? "active" : ""}`}>🏷️ Clasificación</li>
                <li onClick={() => setSelectedMenu("messages")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "messages" ? "active" : ""}`}>💬 Messages</li>
                <li onClick={() => setSelectedMenu("notifications")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "notifications" ? "active" : ""}`}>🔔 Notifications</li>
                <li onClick={() => setSelectedMenu("graph")} className={`cursor-pointer hover:text-blue-300 ${selectedMenu === "graph" ? "active" : ""}`}>📊 Graph</li>
                <li onClick={handleLogout} style={{ cursor: "pointer", color: "red" }}>
                    🚪 Cerrar sesión
                </li>
            </ul>
        </aside>
        <main className="main-dashboard">{renderContent()}</main>

        
        </div>
        
    );
}

export default Dashboard;
