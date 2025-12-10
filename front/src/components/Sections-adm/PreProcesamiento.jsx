import React, { useState, useEffect } from 'react';
import { getDocumentos, procesarDataset, getColumnasDocumento } from "../../services/preprocessingService";
import { 
  Database, Sliders, AlertTriangle, Download, 
  CheckCircle, Loader2, CheckSquare, Square, Target,
  Layers, BrainCircuit, TrendingUp, Zap
} from 'lucide-react';

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">{children}</div>
  </div>
);

// --- CONFIGURACIÓN DE MODELOS ---
const TASK_TYPES = [
  {
    id: 'clustering',
    label: 'Agrupamiento',
    desc: 'Clustering (K-Means, DBSCAN)',
    icon: Layers,
    requiresTarget: false 
  },
  {
    id: 'classification',
    label: 'Clasificación',
    desc: 'Predecir categorías (Si/No, A/B)',
    icon: BrainCircuit,
    requiresTarget: true 
  },
  {
    id: 'prediction',
    label: 'Predicción',
    desc: 'Regresión numérica (Costos)',
    icon: TrendingUp,
    requiresTarget: true 
  },
  {
    id: 'optimization',
    label: 'Optimización',
    desc: 'Maximizar recursos',
    icon: Zap,
    requiresTarget: true 
  }
];

export default function Preprocesamiento() {
  const [docs, setDocs] = useState([]);
  const [columns, setColumns] = useState([]); 
  
  // --- Estados del Formulario ---
  const [selectedDocId, setSelectedDocId] = useState("");
  const [configName, setConfigName] = useState("");
  
  const [selectedTask, setSelectedTask] = useState(TASK_TYPES[0]); 
  
  const [targetColumn, setTargetColumn] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState(new Set());

  // Estados UI
  const [processing, setProcessing] = useState(false);
  const [loadingCols, setLoadingCols] = useState(false);
  const [resultMsg, setResultMsg] = useState(null);

  // 1. Cargar inicial
  useEffect(() => {
    getDocumentos().then(setDocs).catch(console.error);
  }, []);

  // 2. Cargar columnas
  useEffect(() => {
    if (!selectedDocId) {
        setColumns([]);
        return;
    }
    setLoadingCols(true);
    setResultMsg(null);
    getColumnasDocumento(selectedDocId)
      .then(cols => {
        setColumns(cols);
        setSelectedFeatures(new Set(cols)); 
        setTargetColumn("");
        setConfigName("");
      })
      .catch(err => setResultMsg({ type: 'error', text: err.message }))
      .finally(() => setLoadingCols(false));
  }, [selectedDocId]);

  // --- Handlers ---

  const handleTaskChange = (task) => {
    setSelectedTask(task);
    // Si la nueva tarea no requiere target, limpiamos la selección
    if (!task.requiresTarget) {
        setTargetColumn("");
    }
  };

  const toggleFeature = (col) => {
    const newSet = new Set(selectedFeatures);
    if (newSet.has(col)) {
        newSet.delete(col);
        // Si borro la columna target, limpiar selección target
        if (targetColumn === col) setTargetColumn("");
    } else {
        newSet.add(col);
    }
    setSelectedFeatures(newSet);
  };

  const handleSetTarget = (col) => {
    if (!selectedTask.requiresTarget) return;

    if (targetColumn === col) {
        setTargetColumn("");
    } else {
        setTargetColumn(col);
        // Aseguramos que target sea feature también
        const newSet = new Set(selectedFeatures);
        newSet.add(col);
        setSelectedFeatures(newSet);
    }
  };

  const handleProcess = async () => {
    // Validaciones
    if (!selectedDocId) return alert("Falta seleccionar documento");
    if (!configName) return alert("Falta nombre de configuración");
    
    if (selectedTask.requiresTarget && !targetColumn) {
        return alert(`Para ${selectedTask.label} debes seleccionar una columna Objetivo (Target)`);
    }
    
    if (selectedFeatures.size < 2) return alert("Selecciona al menos 2 columnas");

    setProcessing(true);
    setResultMsg(null);

    // Filtramos las columnas que NO están seleccionadas (para enviarlas como drop_cols)
    const dropCols = columns.filter(col => !selectedFeatures.has(col));

    try {
        // Llamada Síncrona (Esperamos a que el backend responda)
        const result = await procesarDataset({
            documento_id: selectedDocId,
            config_name: configName,
            target: selectedTask.requiresTarget ? targetColumn : null,
            drop_cols: dropCols,
            task_type: selectedTask.id 
        });

        setResultMsg({ 
            type: 'success', 
            text: `¡Éxito! Dataset procesado (ID: ${result.id_procesado}). Filas: ${result.detalles?.filas}, Cols: ${result.detalles?.columnas}` 
        });
    } catch (error) {
        setResultMsg({ type: 'error', text: error.message });
    } finally {
        setProcessing(false);
    }
  };

  return (
    <div className="container-fluid py-4 font-sans" style={{ maxWidth: '1400px' }}>
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
            <h2 className="h4 fw-bold text-dark d-flex align-items-center gap-2">
                <Sliders className="text-primary" /> Preprocesamiento de Datos
            </h2>
            <p className="text-muted small mb-0">Transforma datos crudos en vectores numéricos según el modelo a utilizar.</p>
        </div>
      </div>

      <div className="row g-4">
        
        {/* Panel Izquierdo: Configuración */}
        <div className="col-md-4">
            <Card className="h-100 bg-white">
                <h6 className="fw-bold mb-4 d-flex align-items-center gap-2 text-primary">
                    <Database size={18} /> 1. Configuración
                </h6>
                
                <div className="mb-4">
                    <label className="form-label small fw-bold text-muted text-uppercase">Documento Origen</label>
                    <select 
                        className="form-select" 
                        value={selectedDocId} 
                        onChange={e => setSelectedDocId(e.target.value)}
                    >
                        <option value="">-- Seleccionar --</option>
                        {docs.map(d => <option key={d.id} value={d.id}>{d.titulo}</option>)}
                    </select>
                </div>

                {/* SELECTOR DE TIPO DE PROCESO (ESTILOS CORREGIDOS) */}
                <div className="mb-4">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Modelo a Entrenar</label>
                    <div className="row g-2">
                        {TASK_TYPES.map(task => (
                            <div className="col-6" key={task.id}>
                                <button 
                                    className={`btn w-100 h-100 d-flex flex-column align-items-center p-2 border text-center transition-all 
                                    ${selectedTask.id === task.id 
                                        ? 'border-primary bg-primary bg-opacity-10 text-primary shadow-sm' // Fondo sutil, texto azul
                                        : 'btn-light text-muted bg-white border-light' // Inactivo
                                    }`}
                                    onClick={() => handleTaskChange(task)}
                                    style={{minHeight: '80px'}}
                                >
                                    <task.icon size={20} className="mb-1"/>
                                    <span className="small fw-bold" style={{fontSize: '0.8rem'}}>{task.label}</span>
                                    <span className="text-xs opacity-75 d-none d-xl-block" style={{fontSize: '0.65rem'}}>{task.desc}</span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mb-3">
                    <label className="form-label small fw-bold text-muted text-uppercase">Nombre de Versión</label>
                    <input 
                        type="text" 
                        className="form-control" 
                        placeholder={`Ej: ${selectedTask.label} dataset v1`}
                        value={configName}
                        onChange={e => setConfigName(e.target.value)}
                        disabled={!selectedDocId}
                    />
                </div>

                <hr className="my-4" />

                {resultMsg && (
                    <div className={`alert ${resultMsg.type === 'success' ? 'alert-success' : 'alert-danger'} small mb-3`}>
                        <div className="d-flex align-items-center gap-2">
                            {resultMsg.type === 'success' ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>}
                            <strong>{resultMsg.type === 'success' ? 'Proceso Terminado' : 'Error'}</strong>
                        </div>
                        <div className="mt-1">{resultMsg.text}</div>
                    </div>
                )}

                <button 
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-bold"
                    onClick={handleProcess}
                    disabled={processing || !selectedDocId || !configName}
                >
                    {processing ? <Loader2 className="animate-spin" /> : <Download size={18} />}
                    {processing ? "Procesando..." : "Ejecutar Procesamiento"}
                </button>
            </Card>
        </div>

        {/* Panel Derecho: Selección de Columnas */}
        <div className="col-md-8">
            <Card className="h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0 d-flex align-items-center gap-2 text-primary">
                        <Sliders size={18} /> 2. Selección de Variables
                    </h6>
                    
                    <div className="d-flex gap-3 small text-muted">
                        <div className="d-flex align-items-center gap-1">
                            <CheckSquare size={14} className="text-primary"/> Feature (X)
                        </div>
                        {selectedTask.requiresTarget && (
                            <div className="d-flex align-items-center gap-1">
                                <Target size={14} className="text-danger"/> Target (y)
                            </div>
                        )}
                    </div>
                </div>

                {!selectedDocId ? (
                    <div className="text-center py-5 text-muted opacity-50 bg-light rounded border border-dashed">
                        <Database size={48} className="mb-3" />
                        <p>Selecciona un documento para cargar sus variables.</p>
                    </div>
                ) : loadingCols ? (
                    <div className="text-center py-5">
                        <Loader2 className="animate-spin text-primary" size={32} />
                        <p className="mt-2 text-muted">Analizando estructura...</p>
                    </div>
                ) : (
                    <div className="table-responsive border rounded">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light text-uppercase small text-muted">
                                <tr>
                                    <th className="ps-4 py-3">Variable</th>
                                    <th className="text-center" style={{width: '100px'}}>Usar</th>
                                    {selectedTask.requiresTarget && (
                                        <th className="text-center" style={{width: '100px'}}>Objetivo</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {columns.map((col) => {
                                    const isSelected = selectedFeatures.has(col);
                                    const isTarget = targetColumn === col;
                                    const isDimmed = !isSelected;
                                    
                                    return (
                                        <tr key={col} className={isDimmed ? "bg-light text-muted" : "fw-medium"}>
                                            <td className="ps-4">
                                                {col}
                                                {isTarget && <span className="badge bg-danger ms-2" style={{fontSize:'0.6rem'}}>TARGET</span>}
                                            </td>
                                            
                                            <td className="text-center cursor-pointer" onClick={() => toggleFeature(col)}>
                                                {isSelected ? 
                                                    <CheckSquare className="text-primary mx-auto" size={20} /> : 
                                                    <Square className="text-muted mx-auto opacity-50" size={20} />
                                                }
                                            </td>

                                            {selectedTask.requiresTarget && (
                                                <td className="text-center cursor-pointer" onClick={() => handleSetTarget(col)}>
                                                    <div 
                                                        className={`rounded-circle border d-flex align-items-center justify-content-center mx-auto transition-all ${isTarget ? 'bg-danger border-danger shadow-sm' : 'bg-white border-secondary opacity-25'}`} 
                                                        style={{width: 20, height: 20}}
                                                    >
                                                        {isTarget && <div className="bg-white rounded-circle" style={{width: 8, height: 8}}></div>}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
      </div>
      
      {/* Estilos para animar el spinner */}
      <style>{`
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .animate-spin {
            animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}