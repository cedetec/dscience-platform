/**
 * @file Adm_dashboard.jsx
 * @brief Panel de administración del sistema D-Science.
 */

import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import HomeSection from "./Sections-adm/Home";
import Usuarios from "./Sections-adm/Usuarios";
import Ingesta from "./Sections-adm/Ingesta";
import PreProcesamiento from "./Sections-adm/PreProcesamiento";
import Archivos from "./Sections-adm/Archivos";
import Prediction from "./Sections-adm/Prediccion";
import HistoryModels from "./Sections-adm/HistoryModels";
import Clustering from "./Sections-adm/Clustering";
import Clasication from "./Sections-adm/Clasificacion";

// ICONOS
import { 
    Home, 
    Users, 
    FileInput, 
    FileCog, 
    FolderOpen, 
    BrainCircuit, 
    Boxes, 
    Tags, 
    LogOut, 
    User,
    Database
} from "lucide-react";

export default function Adm_dashboard() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [navContext, setNavContext] = useState([]);
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const rolId = String(user.rol_id);
    const isAdmin = rolId === "1"; 


    const [selectedMenu, selectMenu] = useState(() => {
        const saved = localStorage.getItem("lastSelectedMenu");
        if (!isAdmin && saved === "usuarios") return "home";
        return saved || "home";
    });

    const setSelectedMenu = (menu) => {
        selectMenu(menu);
        setMenuOpen(false);
    };

    useEffect(() => {
        localStorage.setItem("lastSelectedMenu", selectedMenu);
    }, [selectedMenu]);


    if (rolId === "3") {
        return <Navigate to="/unauthorized" replace />;
    }
  

    const handleLogout = () => {
        localStorage.removeItem("user"); 
        localStorage.removeItem("token");
        localStorage.removeItem("lastSelectedMenu"); 
    
        window.location.href = "/login";
    };

    const handleNavigation = (targetMenu, context = null) => {
        setNavContext(context);
        setSelectedMenu(targetMenu);
    };

    const renderContent = () => {
        switch (selectedMenu) {
            case "home": return <HomeSection />;
            case "usuarios": return isAdmin ? <Usuarios /> : <HomeSection />;
            case "ingesta": return <Ingesta />;
            case "procesamiento": return <PreProcesamiento />;
            case "history": return <HistoryModels onNavigate={handleNavigation} />;
            case "prediction": return <Prediction />;
            case "clustering": return <Clustering />;
            case "clasification": return <Clasication />
            case "archivos": return <Archivos onNavigate={handleNavigation} navContext={navContext} />;
;
            default: return <HomeSection />;
        }
    };

    const getNavItemClass = (menuName) => {
        const baseClass = "nav-link d-flex align-items-center gap-3 py-2 px-3 rounded transition-all cursor-pointer border-0 w-100 text-start";
        return selectedMenu === menuName 
            ? `${baseClass} active fw-bold shadow-sm bg-primary text-white` 
            : `${baseClass} text-white text-opacity-75 bg-transparent bg-hover-dark`;
    };

    return (
        <div className="admin-workspace d-flex flex-column flex-md-row vh-100 overflow-hidden bg-light">
            
            <button type="button" className="btn btn-dark rounded-0 d-md-none flex-shrink-0"
                aria-controls="admin-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? "Cerrar menú" : "Menú de administración"}
            </button>
            <aside id="admin-menu"
                className={`admin-menu-panel bg-dark text-white flex-column flex-md-shrink-0 shadow-lg d-md-flex ${menuOpen ? "d-flex" : "d-none"}`}
                style={{ zIndex: 10 }}
            >
                {/* Perfil del Usuario */}
                <div className="p-4 border-bottom border-secondary border-opacity-50 text-center">
                    <div 
                        className={`bg-opacity-25 rounded-circle d-inline-flex align-items-center justify-content-center mb-3 ${isAdmin ? 'bg-danger' : 'bg-primary'}`}
                        style={{ width: "64px", height: "64px" }}
                    >
                        <User size={32} className="text-white" />
                    </div>
                    <h5 className="fw-bold mb-1 text-truncate">
                        {user.nombre ? user.nombre : "Usuario DScience"}
                    </h5>
                    <p className="text-white-50 small mb-0 text-truncate">
                        {user.email ? user.email : "usuario@dscience.cl"}
                    </p>
                    <span className={`badge mt-2 border text-uppercase ${isAdmin ? 'bg-danger bg-opacity-25 text-danger border-danger' : 'bg-primary bg-opacity-25 text-primary border-primary'}`}>
                        {isAdmin ? "Administrador" : "Investigador"}
                    </span>
                </div>

                {/* Menú de Navegación con Scroll Interno */}
                <div className="flex-grow-1 overflow-y-auto p-3 custom-scrollbar">
                    
                    <nav className="nav nav-pills flex-column">
                        <button onClick={() => setSelectedMenu("home")} className={getNavItemClass("home")}>
                            <Home size={18} /> Home
                        </button>
                        
                        {/* CONDICIONAL: Solo mostrar el botón si es Admin */}
                        {isAdmin && (
                            <button onClick={() => setSelectedMenu("usuarios")} className={getNavItemClass("usuarios")}>
                                <Users size={18} /> Usuarios
                            </button>
                        )}
                    </nav>

                    <nav className="nav nav-pills flex-column mt-3">
                        <button onClick={() => setSelectedMenu("ingesta")} className={getNavItemClass("ingesta")}>
                            <FileInput size={18} /> Ingresar Docs
                        </button>
                        <button onClick={() => setSelectedMenu("procesamiento")} className={getNavItemClass("procesamiento")}>
                            <FileCog size={18} /> Pre-Procesamiento
                        </button>
                        <button onClick={() => setSelectedMenu("archivos")} className={getNavItemClass("archivos")}>
                            <FolderOpen size={18} /> Gestión de Archivos
                        </button>
                    </nav>
                    <nav className="nav nav-pills flex-column mt-3">
                        <button onClick={() => setSelectedMenu("history")} className={getNavItemClass("history")}>
                            <Database size={18} /> Historial Modelos
                        </button>
                        <button onClick={() => setSelectedMenu("prediction")} className={getNavItemClass("prediction")}>
                            <BrainCircuit size={18} /> Predicción
                        </button>
                        <button onClick={() => setSelectedMenu("clustering")} className={getNavItemClass("clustering")}>
                            <Boxes size={18} /> Clustering
                        </button>
                        <button onClick={() => setSelectedMenu("clasification")} className={getNavItemClass("clasification")}>
                            <Tags size={18} /> Clasificación
                        </button>
                    </nav>
                </div>

                {/* Footer del Sidebar (Logout) */}
                <div className="p-3 border-top border-secondary border-opacity-50 mt-auto">
                    <button 
                        onClick={handleLogout} 
                        className="btn btn-outline-danger border-0 w-100 d-flex align-items-center gap-3 px-3 py-2 text-start"
                    >
                        <LogOut size={18} /> Cerrar sesión
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className={`flex-grow-1 overflow-y-auto bg-light position-relative d-md-block ${menuOpen ? "d-none" : ""}`}>
                <div className="p-1 p-md-5 w-100 mx-auto" style={{ maxWidth: "1600px" }}>
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}