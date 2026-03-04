/**
 * @file Adm_dashboard.jsx
 * @brief Panel de administración del sistema D-Science.
 * @description Vista exclusiva para usuarios con rol de administrador.
 */

import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";
import HomeSection from "./Sections-adm/Home";
import Usuarios from "./Sections-adm/Usuarios";
import Ingesta from "./Sections-adm/Ingesta";
import PreProcesamiento from "./Sections-adm/PreProcesamiento";
import Modelos from "./Sections-adm/Modelos";
import Archivos from "./Sections-adm/Archivos";
import Reportes from "./Sections-adm/Reportes";
import Prediction from "./Sections-adm/Prediccion";
import Optimzation from "./Sections-adm/Optimizacion";
import Clustering from "./Sections-adm/Clustering";
import Clasication from "./Sections-adm/Clasificacion";
import ComputerVision from "./Sections-adm/ComputerVision";
import { 
    Home, 
    Users, 
    FileInput, 
    FileCog, 
    FolderOpen, 
    Zap, 
    BrainCircuit, 
    Boxes, 
    Tags, 
    Camera, 
    LogOut, 
    User
} from "lucide-react";

/**
 * @function Adm_dashboard
 * @brief Contenedor principal para la interfaz de administración.
 */
function Adm_dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    const [selectedMenu, setSelectedMenu] = useState(() => {
        const saved = localStorage.getItem("lastSelectedMenu");
        return saved || "home";
    });

    useEffect(() => {
        localStorage.setItem("lastSelectedMenu", selectedMenu);
    }, [selectedMenu]);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        console.log("Sesión cerrada");
        localStorage.removeItem("user"); 
        localStorage.removeItem("lastSelectedMenu"); 
        navigate("/");
    };

    const handleNavigation = (targetMenu) => {
        setSelectedMenu(targetMenu);
    };

    const renderContent = () => {
        switch (selectedMenu) {
            case "home": return <HomeSection />;
            case "usuarios": return <Usuarios />;
            case "ingesta": return <Ingesta />;
            case "procesamiento": return <PreProcesamiento />;
            case "modelos": return <Modelos />;
            case "archivos": return <Archivos onNavigate={handleNavigation} />;
            case "reportes": return <Reportes />;
            case "prediction": return <Prediction />;
            case "optimization": return <Optimzation />;
            case "clustering": return <Clustering />;
            case "clasification": return <Clasication />;
            case "computervision": return <ComputerVision />;
            default: return <HomeSection />;
        }
    };

    const menuItemClass = (menuName) => 
        `flex items-center gap-3 cursor-pointer p-2 rounded-md transition-colors hover:text-blue-300 ${selectedMenu === menuName ? "active text-blue-400 font-bold" : ""}`;

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="profile flex flex-col items-center mb-6">
                    <div className="avatar bg-gray-700 p-4 rounded-full mb-2">
                        <User size={40} className="text-white" />
                    </div>
                    <h4 className="font-semibold">{user ? user.nombre : "Cargando..."}</h4>
                    <p className="text-sm text-gray-400">{user ? user.email : "Cargando..."}</p>
                </div>

                <ul className="menu space-y-2">
                    <li onClick={() => setSelectedMenu("home")} className={menuItemClass("home")}>
                        <Home size={20} /> Home
                    </li>
                    <li onClick={() => setSelectedMenu("usuarios")} className={menuItemClass("usuarios")}>
                        <Users size={20} /> Usuarios
                    </li>
                    <li onClick={() => setSelectedMenu("ingesta")} className={menuItemClass("ingesta")}>
                        <FileInput size={20} /> Ingresar Documentos
                    </li>
                    <li onClick={() => setSelectedMenu("procesamiento")} className={menuItemClass("procesamiento")}>
                        <FileCog size={20} /> Pre-Procesamiento
                    </li>
                    <li onClick={() => setSelectedMenu("archivos")} className={menuItemClass("archivos")}>
                        <FolderOpen size={20} /> Archivos
                    </li>
                    <li onClick={() => setSelectedMenu("optimization")} className={menuItemClass("optimization")}>
                        <Zap size={20} /> Optimización
                    </li>
                    <li onClick={() => setSelectedMenu("prediction")} className={menuItemClass("prediction")}>
                        <BrainCircuit size={20} /> Predicción
                    </li>
                    <li onClick={() => setSelectedMenu("clustering")} className={menuItemClass("clustering")}>
                        <Boxes size={20} /> Clustering
                    </li>
                    <li onClick={() => setSelectedMenu("clasification")} className={menuItemClass("clasification")}>
                        <Tags size={20} /> Clasificación
                    </li>
                    <li onClick={() => setSelectedMenu("computervision")} className={menuItemClass("computervision")}>
                        <Camera size={20} /> Visión Computacional
                    </li>
                    
                    <div className="border-t border-gray-600 my-2 pt-2">
                        <li onClick={handleLogout} className="flex items-center gap-3 cursor-pointer p-2 text-red-400 hover:text-red-300 transition-colors">
                            <LogOut size={20} /> Cerrar sesión
                        </li>
                    </div>
                </ul>
            </aside>
            <main className="main-dashboard">{renderContent()}</main>
        </div>
    );
}

export default Adm_dashboard;