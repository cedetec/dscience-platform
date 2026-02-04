/**
 * @file Dashboard.jsx
 * @brief Panel de control para Usuario Estándar (Solo Inferencia).
 * @description Permite acceder a los modelos ya entrenados para usarlos (predecir/clasificar).
 * NO permite entrenar nuevos modelos.
 */

import { useNavigate } from "react-router-dom";
import "./Style.css";
import { useState, useEffect } from "react";

// --- SECCIONES ---
import Home from "./Sections/Home";
import YourWork from "./Sections/YourWork";
import MyModels from "./Sections/MyModels"; // El Hub de Inferencia (Reutilizable)

// --- ICONOS ---
import { 
    Home as HomeIcon, 
    Briefcase, 
    LogOut, 
    User,
    FlaskConical, // Icono Laboratorio
    LayoutGrid,   // Icono Todo
    BrainCircuit, // Icono Predicción
    Tags,         // Icono Clasificación
    Boxes,        // Icono Clustering
    Zap,          // Icono Optimización
    Camera        // Icono Visión
} from "lucide-react";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [selectedMenu, setSelectedMenu] = useState("home");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        console.log("Sesión cerrada");
        localStorage.removeItem("user"); 
        navigate("/"); 
    };

    // --- ENRUTADOR DE INFERENCIA ---
    // Todas las opciones llevan a 'MyModels', pero con diferentes filtros iniciales
    const renderContent = () => {
        switch (selectedMenu) {
            case "home": return <Home />;
            case "work": return <YourWork />;
            
            // --- LABORATORIO (Accesos directos al Hub) ---
            case "lab-all": 
                return <MyModels initialFilter="all" />;
            
            case "lab-prediction": 
                return <MyModels initialFilter="prediction" />;
            
            case "lab-classification": 
                return <MyModels initialFilter="classification" />;
            
            case "lab-clustering": 
                return <MyModels initialFilter="clustering" />;
            
            case "lab-optimization": 
                return <MyModels initialFilter="optimization" />;
            
            case "lab-vision": 
                return <MyModels initialFilter="computer_vision" />;
            
            default: return <Home />;
        }
    };

    const menuItemClass = (menuName) => 
        `flex items-center gap-3 cursor-pointer p-2 rounded-md transition-colors hover:bg-gray-800 hover:text-blue-300 ${selectedMenu === menuName ? "bg-gray-800 text-blue-400 font-bold border-r-4 border-blue-500" : "text-gray-300"}`;

    return (
        <div className="dashboard-container flex h-screen bg-gray-100 overflow-hidden">
            
            {/* SIDEBAR */}
            <aside className="sidebar w-64 bg-gray-900 text-white flex flex-col shadow-xl z-10">
                
                {/* Perfil */}
                <div className="profile flex flex-col items-center py-8 border-b border-gray-700">
                    <div className="avatar bg-gradient-to-tr from-cyan-500 to-blue-600 p-1 rounded-full mb-3 shadow-lg">
                        <div className="bg-gray-900 p-3 rounded-full">
                            <User size={32} className="text-white" />
                        </div>
                    </div>
                    <h4 className="font-semibold text-lg tracking-wide">{user ? user.nombre : "Usuario"}</h4>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">{user ? user.rol || "Investigador" : "Cargando..."}</p>
                </div>

                {/* Menú */}
                <div className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
                    <ul className="space-y-1">
                        
                        {/* GENERAL */}
                        <li className="px-2 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">General</li>
                        
                        <li onClick={() => setSelectedMenu("home")} className={menuItemClass("home")}>
                            <HomeIcon size={18} /> Inicio
                        </li>
                        <li onClick={() => setSelectedMenu("work")} className={menuItemClass("work")}>
                            <Briefcase size={18} /> Tu Espacio
                        </li>

                        {/* LABORATORIO VIRTUAL (Solo Inferencia) */}
                        <div className="my-2 border-t border-gray-700"></div>
                        <li className="px-2 py-2 text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                            Laboratorio <FlaskConical size={14}/>
                        </li>

                        <li onClick={() => setSelectedMenu("lab-all")} className={menuItemClass("lab-all")}>
                            <LayoutGrid size={18} /> Mis Modelos (Todos)
                        </li>
                        
                        <li onClick={() => setSelectedMenu("lab-prediction")} className={menuItemClass("lab-prediction")}>
                            <BrainCircuit size={18} /> Predicción Numérica
                        </li>
                        
                        <li onClick={() => setSelectedMenu("lab-classification")} className={menuItemClass("lab-classification")}>
                            <Tags size={18} /> Clasificación
                        </li>
                        
                        <li onClick={() => setSelectedMenu("lab-clustering")} className={menuItemClass("lab-clustering")}>
                            <Boxes size={18} /> Clustering
                        </li>

                    </ul>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-700">
                    <li onClick={handleLogout} className="flex items-center gap-3 cursor-pointer p-2 rounded-md text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors">
                        <LogOut size={18} /> Cerrar sesión
                    </li>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="main-dashboard flex-1 overflow-y-auto bg-gray-50 relative">
                <div className="p-6 md:p-8 w-full mx-auto" style={{maxWidth: '1600px'}}>
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}

export default Dashboard;