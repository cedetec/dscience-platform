import Workspace from "./Workspace";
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
    Database
} from "lucide-react";

export default function Adm_dashboard() {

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

    };

    useEffect(() => {
        localStorage.setItem("lastSelectedMenu", selectedMenu);
    }, [selectedMenu]);


    if (rolId === "3") {
        return <Navigate to="/unauthorized" replace />;
    }
  

    const handleNavigation = (targetMenu, context = null) => {
        setNavContext(context);
        setSelectedMenu(targetMenu);
    };

    const renderContent = () => {
        switch (selectedMenu) {
            case "home": return <HomeSection onUsers={isAdmin ? () => handleNavigation("usuarios") : undefined} />;
            case "usuarios": return isAdmin ? <Usuarios /> : <HomeSection onUsers={isAdmin ? () => handleNavigation("usuarios") : undefined} />;
            case "ingesta": return <Ingesta />;
            case "procesamiento": return <PreProcesamiento initialDatasetId={navContext?.initialDatasetId} />;
            case "history": return <HistoryModels onNavigate={handleNavigation} />;
            case "prediction": return <Prediction initialDatasetId={navContext?.initialDatasetId} />;
            case "clustering": return <Clustering initialDatasetId={navContext?.initialDatasetId} />;
            case "clasification": return <Clasication initialDatasetId={navContext?.initialDatasetId} />
            case "archivos": return <Archivos onNavigate={handleNavigation} navContext={navContext} />;
            default: return <HomeSection onUsers={isAdmin ? () => handleNavigation("usuarios") : undefined} />;
        }
    };

    const items = [
        ["home", "Resumen", Home],
        ...(isAdmin ? [["usuarios", "Usuarios", Users]] : []),
        ["ingesta", "Ingesta", FileInput],
        ["procesamiento", "Preprocesamiento", FileCog],
        ["archivos", "Archivos", FolderOpen],
        ["prediction", "Predicción", BrainCircuit],
        ["clustering", "Clustering", Boxes],
        ["clasification", "Clasificación", Tags],
        ["history", "Historial de modelos", Database],
    ];
    return <Workspace items={items} current={selectedMenu} onChange={handleNavigation}>
        {renderContent()}
    </Workspace>;
}
