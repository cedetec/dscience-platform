/**
 * @file Dashboard.jsx
 * @brief Contenedor principal del panel de control privado.
 * @description Componente "Layout" principal para usuarios estándar.
 */

import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";

// Importación de componentes de secciones
import Home from "./Sections/Home";
import YourWork from "./Sections/YourWork";
import Optimzation from "./Sections/Optimizacion";
import Prediction from "./Sections/Prediccion";
import Clustering from "./Sections/Clustering";
import Clasication from "./Sections/Clasificacion";
import ComputerVision from "./Sections/ComputerVision";

// Importación de iconos Lucide
import { 
    Home as HomeIcon, // Renombrado para evitar conflicto con el componente Home
    Briefcase, 
    Zap, 
    BrainCircuit, 
    Boxes, 
    Tags, 
    LogOut, 
    Camera,
    User 
} from "lucide-react";

/**
 * @function Dashboard
 * @brief Componente padre del sistema tras el login.
 */
function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [selectedMenu, setSelectedMenu] = useState("home");

    const handleLogout = () => {
        console.log("Sesión cerrada");
        // localStorage.removeItem("user"); 
        navigate("/"); 
    };

    const renderContent = () => {
        switch (selectedMenu) {
            case "home": return <Home />;
            case "work": return <YourWork />;
            case "optimization": return <Optimzation />;
            case "prediction": return <Prediction />;
            case "clustering": return <Clustering />;
            case "clasification": return <Clasication />;
            case "vscomputer": return <ComputerVision />;
            default: return <Home />;
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    // Helper para clases CSS dinámicas (Mismo estilo que el Admin Dashboard)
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
                        <HomeIcon size={20} /> Home
                    </li>
                    <li onClick={() => setSelectedMenu("work")} className={menuItemClass("work")}>
                        <Briefcase size={20} /> Tu trabajo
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
                    <li onClick={() => setSelectedMenu("vscomputer")} className={menuItemClass("vscomputer")}>
                        <Camera size={20} /> Visión por Computador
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

export default Dashboard;