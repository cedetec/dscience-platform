import React, { useState } from 'react';
import { ArrowLeft, Download, Layers, PlayCircle, Users } from 'lucide-react';
import { inferirModelo } from '../../../services/ModelosService';
import * as XLSX from 'xlsx';

export default function InferenceClustering({ model, onBack }) {
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);

    // Mapeo de colores para clusters (visual)
    const CLUSTER_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    const handlePredict = async () => {
        if (!file) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("version_id", model.id);

            const res = await inferirModelo(formData);
            setResults(res.preview);
        } catch (e) {
            alert("Error en clustering: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if(!results) return;
        const ws = XLSX.utils.json_to_sheet(results);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Segmentacion");
        XLSX.writeFile(wb, `Clusters_${model.nombre_modelo}.xlsx`);
    };

    return (
        <div className="container-fluid py-4" style={{maxWidth: '1200px'}}>
            <button onClick={onBack} className="btn btn-link text-decoration-none mb-3 p-0 text-muted d-flex align-items-center gap-2">
                <ArrowLeft size={18} /> Volver a mis modelos
            </button>

            <div className="card border-0 shadow-sm p-4 mb-4 border-start border-4 border-success">
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
                            <Layers className="text-success" /> Segmentación: {model.nombre_modelo}
                        </h3>
                        <p className="text-muted small mb-0">
                            Asigna nuevos datos a los grupos (clusters) existentes.
                        </p>
                    </div>
                    <span className="badge bg-light text-muted border">{model.version}</span>
                </div>

                <div className="d-flex gap-3 align-items-end mt-4">
                    <div className="flex-grow-1">
                        <label className="form-label small fw-bold text-muted">Archivo de Nuevos Clientes/Datos</label>
                        <input 
                            type="file" 
                            className="form-control" 
                            onChange={e => setFile(e.target.files[0])} 
                            accept=".csv, .xlsx" 
                        />
                    </div>
                    <button 
                        onClick={handlePredict} 
                        disabled={!file || loading} 
                        className="btn btn-success text-white fw-bold px-4 d-flex align-items-center gap-2"
                    >
                        {loading ? "Procesando..." : <><PlayCircle size={18}/> Asignar Grupos</>}
                    </button>
                </div>
            </div>

            {results && (
                <div className="animate__animated animate__fadeIn">
                    <div className="card border-0 shadow-sm p-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="d-flex align-items-center gap-2">
                                <Users className="text-success" size={20}/>
                                <h5 className="fw-bold mb-0">Datos Segmentados</h5>
                            </div>
                            <button onClick={handleExport} className="btn btn-outline-success btn-sm d-flex align-items-center gap-2">
                                <Download size={16}/> Exportar Resultados
                            </button>
                        </div>
                        
                        <div className="table-responsive">
                            <table className="table table-hover table-sm small align-middle">
                                <thead className="table-light">
                                    <tr>
                                        {/* La columna 'Predicción' en clustering es el ID del cluster */}
                                        <th className="text-success">Grupo Asignado</th>
                                        {Object.keys(results[0])
                                            .filter(k => k !== 'Predicción')
                                            .map(k => <th key={k} className="text-muted fw-normal">{k}</th>)
                                        }
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((row, i) => {
                                        // Extraemos el ID numérico del cluster para asignar color si es posible
                                        const clusterId = parseInt(row['Predicción']) || 0;
                                        const color = CLUSTER_COLORS[clusterId % CLUSTER_COLORS.length];

                                        return (
                                            <tr key={i}>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div style={{width: 10, height: 10, borderRadius: '50%', backgroundColor: color}}></div>
                                                        <span className="fw-bold">Grupo {row['Predicción']}</span>
                                                    </div>
                                                </td>
                                                {Object.entries(row)
                                                    .filter(([k]) => k !== 'Predicción')
                                                    .map(([k, v], j) => (
                                                        <td key={j} className="text-muted">{v}</td>
                                                    ))
                                                }
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}