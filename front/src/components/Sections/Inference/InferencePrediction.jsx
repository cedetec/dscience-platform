import React, { useState } from 'react';
import { ArrowLeft, UploadCloud, FileText, Download } from 'lucide-react';
import { inferirModelo } from '../../../services/ModelosService';
import * as XLSX from 'xlsx';

export default function InferencePrediction({ model, onBack }) {
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);

    const handlePredict = async () => {
        if (!file) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("version_id", model.id); // ID de la versión en Postgres

            const res = await inferirModelo(formData);
            setResults(res.preview); // Backend devuelve { preview: [], total_rows: N }
        } catch (e) {
            alert("Error: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if(!results) return;
        const ws = XLSX.utils.json_to_sheet(results);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Predicciones");
        XLSX.writeFile(wb, `Prediccion_${model.nombre_modelo}.xlsx`);
    };

    return (
        <div className="container-fluid py-4" style={{maxWidth: '1200px'}}>
            <button onClick={onBack} className="btn btn-link text-decoration-none mb-3 p-0 text-muted">
                <ArrowLeft size={18} className="me-1"/> Volver a mis modelos
            </button>

            <div className="card border-0 shadow-sm p-4 mb-4">
                <h3 className="fw-bold text-primary mb-1">Predicción: {model.nombre_modelo}</h3>
                <p className="text-muted">Sube un archivo CSV/Excel con las mismas columnas usadas en el entrenamiento.</p>

                <div className="d-flex gap-3 align-items-end mt-3">
                    <div className="flex-grow-1">
                        <label className="form-label small fw-bold">Archivo de Entrada</label>
                        <input type="file" className="form-control" onChange={e => setFile(e.target.files[0])} accept=".csv, .xlsx" />
                    </div>
                    <button onClick={handlePredict} disabled={!file || loading} className="btn btn-primary px-4 fw-bold">
                        {loading ? "Procesando..." : "Predecir Valor"}
                    </button>
                </div>
            </div>

            {results && (
                <div className="card border-0 shadow-sm p-4 animate__animated animate__fadeIn">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">Resultados (Vista Previa)</h5>
                        <button onClick={handleExport} className="btn btn-success btn-sm d-flex align-items-center gap-2">
                            <Download size={16}/> Descargar Excel
                        </button>
                    </div>
                    <div className="table-responsive">
                        <table className="table table-hover table-sm small">
                            <thead className="table-light">
                                <tr>
                                    {Object.keys(results[0]).map(k => (
                                        <th key={k} className={k === 'Valor_Predicho' ? 'text-primary' : ''}>{k}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((row, i) => (
                                    <tr key={i}>
                                        {Object.entries(row).map(([k, v], j) => (
                                            <td key={j} className={k === 'Valor_Predicho' ? 'fw-bold text-primary' : ''}>
                                                {typeof v === 'number' ? v.toFixed(2) : v}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}