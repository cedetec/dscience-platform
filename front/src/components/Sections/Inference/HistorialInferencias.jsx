import React, { useState, useEffect } from 'react';
import { 
    getHistorialInferencias, 
    getDetalleInferencia 
} from '../../../services/ModelosService';
import { 
    Clock, 
    Database, 
    Download, 
    FileText, 
    Search, 
    User as UserIcon
} from 'lucide-react';
import * as XLSX from "xlsx";

export default function HistorialInferencias() {
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    
    const [openDropdownId, setOpenDropdownId] = useState(null);

    // 1. Obtener datos de sesión
    const userStr = localStorage.getItem("user");
    const currentUser = userStr ? JSON.parse(userStr) : { id: null, rol_id: null };

    useEffect(() => {
        const fetchHistorial = async () => {
            if (!currentUser.id) return;

            setLoading(true);
            try {
                const data = await getHistorialInferencias(currentUser.id, currentUser.rol_id);
                setHistorial(data);
            } catch (error) {
                console.error("Error al cargar historial", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistorial();
    }, [currentUser.id, currentUser.rol_id]);

    // 2. Lógica de filtrado
    const filteredHistorial = historial.filter(item => 
        item.nombre_modelo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // 3. Lógica para abrir/cerrar el menú
    const toggleDropdown = (id) => {
        if (openDropdownId === id) {
            setOpenDropdownId(null); 
        } else {
            setOpenDropdownId(id); 
        }
    };

    // 4. Lógica de Descarga 
    const handleDownloadDetail = async (item, format = 'xlsx') => {
        setDownloadingId(item.inferencia_id);
        setOpenDropdownId(null); // Cierra el menú al hacer clic
        
        try {
            const response = await getDetalleInferencia(
                item.inferencia_id, 
                currentUser.id, 
                currentUser.rol_id
            );

            const fullData = response.data?.details; 

            if (!fullData || fullData.length === 0) {
                throw new Error("No hay registros detallados para esta inferencia.");
            }

            const nombreSeguro = (item.nombre_modelo || "Modelo").replace(/[^\w-]+/g, '_');
            const fileName = `Reporte_${nombreSeguro}_${item.inferencia_id}`;

            if (format === 'xlsx') {
                const ws = XLSX.utils.json_to_sheet(fullData);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Resultados");
                XLSX.writeFile(wb, `${fileName}.xlsx`);
            } else if (format === 'csv') {
                const headers = Object.keys(fullData[0]);
                const csvContent = [
                    headers.join(","),
                    ...fullData.map(row => headers.map(h => `"${String(row[h] ?? "").replace(/"/g, '""')}"`).join(","))
                ].join("\n");

                const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${fileName}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

        } catch (error) {
            console.error("Error descargando detalle:", error);
            alert("Error al obtener los datos de MongoDB: " + error.message);
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="container-fluid py-4 animate__animated animate__fadeIn" style={{ maxWidth: "1300px" }}>
            
            <header className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
                        <Clock className="text-primary" /> Historial de Inferencias
                    </h3>
                    <p className="text-muted small mb-0">
                        {currentUser.rol_id === 1 
                            ? "Panel de Administración: Visualizando actividad global." 
                            : "Revisa y descarga tus predicciones anteriores."}
                    </p>
                </div>

                <div className="input-group w-auto shadow-sm">
                    <span className="input-group-text bg-white border-end-0">
                        <Search size={18} className="text-muted" />
                    </span>
                    <input 
                        type="text" 
                        className="form-control border-start-0" 
                        placeholder="Buscar modelo o usuario..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            <div className="card border-0 shadow-sm overflow-visible">
                <div className="table-responsive" style={{ overflow: "visible" }}>
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light border-bottom">
                            <tr>
                                <th className="px-4 py-3">Fecha</th>
                                {currentUser.rol_id === 1 && <th>Usuario</th>}
                                <th>Modelo Utilizado</th>
                                <th>Tipo de Tarea</th>
                                <th className="text-end px-4">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-5">
                                        <div className="spinner-border text-primary spinner-border-sm me-2" />
                                        Cargando historial...
                                    </td>
                                </tr>
                            ) : filteredHistorial.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-5 text-muted">
                                        No se encontraron registros de inferencia.
                                    </td>
                                </tr>
                            ) : filteredHistorial.map((item) => (
                                <tr key={item.inferencia_id}>
                                    <td className="px-4">
                                        <div className="fw-bold">{new Date(item.created_at).toLocaleDateString()}</div>
                                        <div className="text-muted small">{new Date(item.created_at).toLocaleTimeString()}</div>
                                    </td>
                                    
                                    {currentUser.rol_id === 1 && (
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="rounded-circle bg-light p-1"><UserIcon size={14} /></div>
                                                <div>
                                                    <div className="small fw-bold">{item.nombre_usuario}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{item.email_usuario}</div>
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    <td>
                                        <div className="fw-bold text-dark">{item.nombre_modelo}</div>
                                        <span className="badge bg-light text-muted border">Versión: {item.version}</span>
                                    </td>

                                    <td>
                                        <span className={`badge rounded-pill px-3 ${
                                            item.tipo_problema === 'classification' ? 'bg-primary bg-opacity-10 text-primary border border-primary' :
                                            item.tipo_problema === 'clustering' ? 'bg-success bg-opacity-10 text-success border border-success' :
                                            'bg-info bg-opacity-10 text-info border border-info'
                                        }`}>
                                            {item.tipo_problema?.toUpperCase()}
                                        </span>
                                    </td>

                                    <td className="text-end px-4">
                                        {item.mongo_detail_ref ? (
                                            <div className="position-relative d-inline-block">
                                                {/* BOTÓN REACTIVO */}
                                                <button 
                                                    className="btn btn-dark btn-sm d-flex align-items-center gap-2 shadow-sm"
                                                    onClick={() => toggleDropdown(item.inferencia_id)}
                                                    disabled={downloadingId === item.inferencia_id}
                                                >
                                                    {downloadingId === item.inferencia_id 
                                                        ? <div className="spinner-border spinner-border-sm" /> 
                                                        : <Download size={14} />}
                                                    Descargar Resultados
                                                </button>
                                                
                                                {/* MENÚ DESPLEGABLE CONTROLADO POR ESTADO */}
                                                {openDropdownId === item.inferencia_id && (
                                                    <div 
                                                        className="dropdown-menu dropdown-menu-end shadow-sm border show" 
                                                        style={{ position: 'absolute', top: '100%', right: 0, zIndex: 1050, marginTop: '0.25rem' }}
                                                    >
                                                        <button 
                                                            className="dropdown-item d-flex align-items-center gap-2 py-2" 
                                                            onClick={() => handleDownloadDetail(item, 'xlsx')}
                                                        >
                                                            <FileText size={14} className="text-success" /> Formato Excel (.xlsx)
                                                        </button>
                                                        <button 
                                                            className="dropdown-item d-flex align-items-center gap-2 py-2" 
                                                            onClick={() => handleDownloadDetail(item, 'csv')}
                                                        >
                                                            <Database size={14} className="text-secondary" /> Formato CSV (.csv)
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-muted small italic">Datos no persistidos</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <footer className="mt-4 text-center">
                <small className="text-muted">
                    Mostrando {filteredHistorial.length} registros de inferencia.
                </small>
            </footer>
        </div>
    );
}