import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import MyModels from "./Sections/MyModels"; 
import HistorialInferencias from "./Sections/Inference/HistorialInferencias"; // 1. NUEVO IMPORT

// ICONOS
import { 
    LogOut, 
    User,
    LayoutGrid,   
    BrainCircuit, 
    Tags,         
    Boxes,
    History // 2. NUEVO ICONO        
} from "lucide-react";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [selectedMenu, setSelectedMenu] = useState("lab-all");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        console.log("Sesión cerrada");
        localStorage.removeItem("user"); 
        localStorage.removeItem("token"); // Buena práctica limpiar también el token
        navigate("/"); 
    };

    // ENRUTADOR DE INFERENCIA
    const renderContent = () => {
        switch (selectedMenu) {
            case "lab-all": return <MyModels initialFilter="all" />;
            case "lab-prediction": return <MyModels initialFilter="prediction" />;
            case "lab-classification": return <MyModels initialFilter="classification" />;
            case "lab-clustering": return <MyModels initialFilter="clustering" />;
            
            // 3. NUEVA VISTA EN EL ENRUTADOR
            case "historial": return <HistorialInferencias />; 
            
            default: return <MyModels initialFilter="all" />;
        }
    };

    // Helper para las clases de los ítems del menú usando Bootstrap
    const getNavItemClass = (menuName) => {
        const baseClass = "nav-link d-flex align-items-center gap-3 py-2 px-3 mb-2 rounded transition-all cursor-pointer";
        return selectedMenu === menuName 
            ? `${baseClass} active fw-bold shadow-sm` 
            : `${baseClass} text-white text-opacity-75 bg-hover-dark`; 
    };

    return (
        <div className="d-flex vh-100 overflow-hidden bg-light">
            
            {/* SIDEBAR */}
            <aside 
                className="bg-dark text-white d-flex flex-column flex-shrink-0 shadow-lg" 
                style={{ width: "280px", zIndex: 10 }}
            >
                {/* Perfil del Usuario */}
                <div className="p-4 border-bottom border-secondary border-opacity-50 text-center">
                    <div 
                        className="bg-secondary bg-opacity-25 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style={{ width: "64px", height: "64px" }}
                    >
                        <User size={32} className="text-white" />
                    </div>
                    <h5 className="fw-bold mb-1 text-truncate">
                        {user ? user.nombre : "Usuario Lab"}
                    </h5>
                    <span className="badge bg-primary bg-opacity-25 text-primary border border-primary text-uppercase">
                        {user ? user.rol : "Investigador"}
                    </span>
                </div>

                {/* Menú de Navegación */}
                <div className="flex-grow-1 overflow-y-auto p-3">
                    <p className="text-muted small fw-bold text-uppercase tracking-wider mb-3 px-2">
                        Model Hub
                    </p>
                    <nav className="nav nav-pills flex-column">
                        <button 
                            onClick={() => setSelectedMenu("lab-all")} 
                            className={`btn text-start ${getNavItemClass("lab-all")}`}
                        >
                            <LayoutGrid size={18} /> Todos los Modelos 
                        </button>
                        
                        <button 
                            onClick={() => setSelectedMenu("lab-prediction")} 
                            className={`btn text-start ${getNavItemClass("lab-prediction")}`}
                        >
                            <BrainCircuit size={18} /> Predicción Numérica
                        </button>
                        
                        <button 
                            onClick={() => setSelectedMenu("lab-classification")} 
                            className={`btn text-start ${getNavItemClass("lab-classification")}`}
                        >
                            <Tags size={18} /> Clasificación
                        </button>
                        
                        <button 
                            onClick={() => setSelectedMenu("lab-clustering")} 
                            className={`btn text-start ${getNavItemClass("lab-clustering")}`}
                        >
                            <Boxes size={18} /> Clustering
                        </button>
                    </nav>

                    {/* 4. NUEVA SECCIÓN DE ACTIVIDAD */}
                    <hr className="border-secondary border-opacity-50 my-3" />
                    
                    <p className="text-muted small fw-bold text-uppercase tracking-wider mb-3 px-2">
                        Actividad
                    </p>
                    <nav className="nav nav-pills flex-column">
                        <button 
                            onClick={() => setSelectedMenu("historial")} 
                            className={`btn text-start ${getNavItemClass("historial")}`}
                        >
                            <History size={18} /> Historial de uso
                        </button>
                    </nav>
                </div>

                {/* Footer del Sidebar (Logout) */}
                <div className="p-3 border-top border-secondary border-opacity-50">
                    <button 
                        onClick={handleLogout} 
                        className="btn btn-outline-danger border-0 w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <LogOut size={18} /> Cerrar sesión
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-grow-1 overflow-y-auto bg-light position-relative">
                <div className="p-4 p-md-5 w-100 mx-auto" style={{ maxWidth: "1600px" }}>
                    {renderContent()}
                </div>
            </main>

        </div>
    );
}

export default Dashboard;