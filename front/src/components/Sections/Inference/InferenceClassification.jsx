import React, { useState } from 'react';
import { ArrowLeft, Download, UploadCloud, Tag, CheckCircle, AlertTriangle } from 'lucide-react';
import { inferirModelo } from '../../../services/ModelosService';
import * as XLSX from 'xlsx';

export default function InferenceClassification({ model, onBack }) {
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState(null);

    const handlePredict = async () => {
        if (!file) return;
        setLoading(true);
        setResults(null);
        
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("version_id", model.id); // ID de Postgres

            const res = await inferirModelo(formData);
            setResults(res.preview);
            
            // Calcular estadísticas simples para el usuario
            if (res.preview.length > 0) {
                const counts = {};
                res.preview.forEach(row => {
                    const label = row['Predicción'];
                    counts[label] = (counts[label] || 0) + 1;
                });
                setStats(counts);
            }

        } catch (e) {
            alert("Error en clasificación: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if(!results) return;
        const ws = XLSX.utils.json_to_sheet(results);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Clasificación");
        XLSX.writeFile(wb, `Clasificacion_${model.nombre_modelo}.xlsx`);
    };

    return (
        <div className="container-fluid py-4" style={{maxWidth: '1200px'}}>
            {/* Header de Navegación */}
            <button onClick={onBack} className="btn btn-link text-decoration-none mb-3 p-0 text-muted d-flex align-items-center gap-2">
                <ArrowLeft size={18} /> Volver a mis modelos
            </button>

            {/* Tarjeta de Carga */}
            <div className="card border-0 shadow-sm p-4 mb-4 border-start border-4 border-warning">
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
                            <Tag className="text-warning" /> Clasificación: {model.nombre_modelo}
                        </h3>
                        <p className="text-muted small mb-0">
                            Sube nuevos datos para que el modelo asigne etiquetas automáticamente.
                        </p>
                    </div>
                    <span className="badge bg-light text-muted border">{model.version}</span>
                </div>

                <div className="d-flex gap-3 align-items-end mt-4">
                    <div className="flex-grow-1">
                        <label className="form-label small fw-bold text-muted">Archivo de Entrada (CSV/Excel)</label>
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
                        className="btn btn-warning text-dark fw-bold px-4 d-flex align-items-center gap-2"
                    >
                        {loading ? "Clasificando..." : <><CheckCircle size={18}/> Ejecutar</>}
                    </button>
                </div>
            </div>

            {/* Resultados */}
            {results && (
                <div className="animate__animated animate__fadeIn">
                    {/* Resumen Rápido */}
                    {stats && (
                        <div className="d-flex gap-3 mb-3 overflow-auto">
                            {Object.entries(stats).map(([key, count]) => (
                                <div key={key} className="card border-0 shadow-sm px-3 py-2 d-flex flex-row align-items-center gap-3">
                                    <div className="rounded-circle bg-warning bg-opacity-25 p-2 text-warning fw-bold">
                                        {key.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="h5 fw-bold mb-0">{count}</div>
                                        <small className="text-muted text-uppercase" style={{fontSize: '0.65rem'}}>{key}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="card border-0 shadow-sm p-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="fw-bold mb-0">Resultados (Vista Previa)</h5>
                            <button onClick={handleExport} className="btn btn-success btn-sm d-flex align-items-center gap-2 fw-medium">
                                <Download size={16}/> Descargar Excel
                            </button>
                        </div>
                        
                        <div className="table-responsive">
                            <table className="table table-hover table-sm small align-middle">
                                <thead className="table-light">
                                    <tr>
                                        {/* Forzamos que la predicción salga primero */}
                                        <th className="bg-warning bg-opacity-10 text-dark">Predicción</th>
                                        {results[0].hasOwnProperty('Confianza') && <th>Confianza</th>}
                                        {Object.keys(results[0])
                                            .filter(k => k !== 'Predicción' && k !== 'Confianza')
                                            .map(k => <th key={k} className="text-muted fw-normal">{k}</th>)
                                        }
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((row, i) => (
                                        <tr key={i}>
                                            <td className="fw-bold text-dark">
                                                <span className="badge bg-warning text-dark border border-warning bg-opacity-25 rounded-pill px-3">
                                                    {row['Predicción']}
                                                </span>
                                            </td>
                                            {row.hasOwnProperty('Confianza') && (
                                                <td className="text-muted">
                                                    {typeof row['Confianza'] === 'number' 
                                                        ? `${(row['Confianza'] * 100).toFixed(1)}%` 
                                                        : row['Confianza']}
                                                </td>
                                            )}
                                            {Object.entries(row)
                                                .filter(([k]) => k !== 'Predicción' && k !== 'Confianza')
                                                .map(([k, v], j) => (
                                                    <td key={j} className="text-muted">{v}</td>
                                                ))
                                            }
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-center mt-2">
                            <small className="text-muted fst-italic">Mostrando primeros {results.length} registros. Descarga el Excel para ver todo.</small>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}