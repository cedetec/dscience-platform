import SaveModelDialog from "./SaveModelDialog";
import ExistingModelSelect from "./ExistingModelSelect";
import VersionNotes from "./VersionNotes";
import React, { useState, useEffect } from 'react';
import { Play, Save, Settings, Database, Brain, RefreshCw, MessageSquare, CheckCircle, PlusCircle, List } from 'lucide-react';
import EvaluationPanel from "./EvaluationPanel";
import { runClassificationStream, saveTrainedModel, getModelos } from '../../services/ModelosService'; 
import { getDocumentosProcesados } from '../../services/datasetService';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";
const token = localStorage.getItem("token") || "";

const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">{children}</div>
  </div>
);



const MODEL_TYPES = [
  { id: 'rf', name: 'Random Forest (Ensamble)', type: 'Bagging' },
  { id: 'svm', name: 'Support Vector Machine', type: 'Linear' },
  { id: 'lr', name: 'Regresión Logística', type: 'Probabilístico' },
  { id: 'knn', name: 'K-Nearest Neighbors', type: 'Instancia' },
];

export default function ClassificationView({ initialDatasetId }) {
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState("");
  const [targetColumn, setTargetColumn] = useState(""); 
  const [availableColumns, setAvailableColumns] = useState([]); 
  const [modelType, setModelType] = useState('rf');
  const [splitRatio, setSplitRatio] = useState(80);
  const [status, setStatus] = useState('idle'); 
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(null);
  const [currentStep, setCurrentStep] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [existingModels, setExistingModels] = useState([]);
  const [changes, setChanges] = useState("");
  const [reason, setReason] = useState("");
  const [saveMode, setSaveMode] = useState('new');
  const [newModelName, setNewModelName] = useState('');
  const [selectedExistingModelId, setSelectedExistingModelId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const [rfEstimators, setRfEstimators] = useState(100);
  const [rfMaxDepth, setRfMaxDepth] = useState(""); 
  const [svmC, setSvmC] = useState(1.0);
  const [svmKernel, setSvmKernel] = useState("linear");
  const [knnNeighbors, setKnnNeighbors] = useState(5);
  const [lrMaxIter, setLrMaxIter] = useState(1000);
  const [lrC, setLrC] = useState(1.0);

  useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProcesados();
          const validDocs = docs.filter(doc => 
             doc.task_type === 'classification' || doc.task_type === 'supervised' || !doc.task_type
          );
          const formatted = validDocs.map(doc => ({
            id: doc.mongo_ref || doc._id || doc.id,
            sqlId: doc.id, 
            name: doc.nombre_configuracion || "Sin nombre",
            size: formatBytes(doc.size),
            target: doc.target_column 
          }));
          setDatasets(formatted);
          const initial = initialDatasetId == null ? formatted[0]
            : formatted.find(item => String(item.sqlId) === String(initialDatasetId));
          if (initial) handleSelectDataset(initial);

          const modelos = await getModelos('classification');
          setExistingModels(modelos);
        } catch (error) {
          console.error("Error cargando datasets:", error);
        } finally {
          setLoadingData(false);
        }
      };    
    fetchData();
  }, [initialDatasetId]);

  const handleSelectDataset = async (ds) => {
      setSelectedDataset(ds.id);
      if(ds.target) {
          setTargetColumn(ds.target);
          setAvailableColumns([ds.target]); 
      } else {
          try {
              const res = await fetch(`${BASE_URL}/ingesta/documentos/${ds.sqlId}/preview?limit=1`, {
                  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
              });
              if(res.ok) {
                  const data = await res.json();
                  if(data.length > 0) {
                      const cols = Object.keys(data[0]);
                      setAvailableColumns(cols);
                      setTargetColumn(cols[cols.length - 1]); 
                  }
              }
          } catch(e) { console.error("Error fetching preview cols:", e); }
      }
  };

  const buildDynamicConfig = () => {
    if (modelType === 'rf') return { n_estimators: Number(rfEstimators), max_depth: rfMaxDepth ? Number(rfMaxDepth) : null };
    if (modelType === 'svm') return { C: Number(svmC), kernel: svmKernel };
    if (modelType === 'knn') return { n_neighbors: Number(knnNeighbors) };
    if (modelType === 'lr') return { max_iter: Number(lrMaxIter), C: Number(lrC) };
    return {};
  };

  const startTraining = () => {
    if (!selectedDataset) return;
    if (!targetColumn) return alert("Debes seleccionar una Columna Objetivo (Target)");
    
    setStatus('training');
    setCurrentStep("Iniciando…");
    setResult(null);
    setSaved(null);
    const config = {
        datasetId: selectedDataset,
        algorithm: modelType,
        targetColumn: targetColumn, 
        testSize: (100 - splitRatio) / 100,
        config: buildDynamicConfig()
    };

    runClassificationStream(config, (data) => {
      if (data.status === "training") setCurrentStep(data.message);
      if (data.status === "completed") {
        setResult(data);
        setStatus("completed");
      }
    }, error => {
      setCurrentStep(error.message);
      setStatus("idle");
    });
  };

  const openSaveModal = () => {
      setShowSaveModal(true);
      setSaveMessage(null);
      setNewModelName('');
      if(existingModels.length > 0) {
          setSaveMode('new');
          setSelectedExistingModelId(String(existingModels[0].modelo_id ?? ""));
      } else {
          setSaveMode('new');
      }
  };

  const confirmSaveModel = async () => {
      if (isSaving || !changes.trim() || !reason.trim()) return;
      const existing = existingModels.find(model => String(model.modelo_id) === selectedExistingModelId);
      const finalName = saveMode === 'new' ? newModelName : existing?.nombre_modelo;
      if(!finalName) {
          setSaveMessage({ type: 'error', text: "Ingresa un nombre para el modelo" });
          return;
      }
      setIsSaving(true);
      try {
          const payload = {
              task_type: 'classification', 
              nombreModelo: finalName,
              model_id: saveMode === "existing" ? existing.modelo_id : null,
              version_changes: changes.trim(),
              version_reason: reason.trim(),
              datasetId: selectedDataset,
              training_id: result.training_id,
              config: result.config
          };

          const res = await saveTrainedModel(payload);
          setSaved({ run_id: res.run_id, version_id: res.version.id, version: res.version.version, nombre_modelo: finalName });
          setChanges("");
          setReason("");
          setSaveMessage({ type: 'success', text: `Modelo guardado exitosamente (${res.version.version})` });
          const updated = await getModelos('classification');
          setExistingModels(updated);
          setTimeout(() => {
              setShowSaveModal(false);
              setSaveMessage(null);
          }, 2000);
      } catch(e) {
          setSaveMessage({ type: 'error', text: e.message || "Error al guardar" });
      } finally {
          setIsSaving(false);
      }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* HEADER */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Brain className="text-warning" size={28} style={{ color: 'var(--accent)' }} />
              Clasificación 
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento de modelos predictivos categóricos.</p>
          </div>
          <div className="d-flex gap-2">
            <button 
              disabled={status !== 'completed'}
              onClick={openSaveModal}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#304d9a' : '#cbd5e1' }}
            >
              <Save size={16} /> Guardar Modelo
            </button>
          </div>
        </div>

        <div className="row g-4">
          {/* CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: 'var(--accent)' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Dataset</h5>
                </div>
                
                {loadingData ? (
                    <div className="text-center py-4 text-muted small"><RefreshCw className="spin-animation mb-1"/> Cargando...</div>
                ) : (
                    <div className="d-flex flex-column gap-2" style={{maxHeight: '200px', overflowY: 'auto'}}>
                        {datasets.map((ds) => (
                          <div 
                            key={ds.id}
                            onClick={() => status === 'idle' && handleSelectDataset(ds)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer transition-all`}
                            style={{ 
                              borderColor: selectedDataset === ds.id ? '#304d9a' : '#dee2e6',
                              backgroundColor: selectedDataset === ds.id ? 'var(--tint)' : 'var(--surface)'
                            }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#304d9a' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>{ds.name}</p>
                                <small className="text-muted">{ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: 'var(--accent)' }} />}
                          </div>
                        ))}
                    </div>
                )}

                <div className="mt-3">
                    <label className="form-label small fw-bold text-muted">Columna Objetivo (Target)</label>
                    <select 
                        className="form-select border-warning bg-light" 
                        value={targetColumn} 
                        onChange={e => setTargetColumn(e.target.value)}
                        disabled={status !== 'idle' || availableColumns.length === 0}
                    >
                        {availableColumns.length === 0 && <option>Selecciona un dataset...</option>}
                        {availableColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                </div>
              </Card>

              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: 'var(--accent)' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
                    <select value={modelType} onChange={(e) => setModelType(e.target.value)} disabled={status !== 'idle'} className="form-select">
                      {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>

                  <div className="p-3 bg-light rounded border">
                    {modelType === 'rf' && (
                      <div className="row g-2">
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">N° Árboles (Estimators)</label>
                          <input type="number" className="form-control form-control-sm" value={rfEstimators} onChange={(e) => setRfEstimators(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">Profundidad Máx. (0 = ilimitado)</label>
                          <input type="number" className="form-control form-control-sm" placeholder="Sin límite" value={rfMaxDepth} onChange={(e) => setRfMaxDepth(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                      </div>
                    )}
                    {modelType === 'svm' && (
                      <div className="row g-2">
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">Regularización (C)</label>
                          <input type="number" step="0.1" className="form-control form-control-sm" value={svmC} onChange={(e) => setSvmC(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">Kernel</label>
                          <select className="form-select form-select-sm" value={svmKernel} onChange={(e) => setSvmKernel(e.target.value)} disabled={status !== 'idle'}>
                            <option value="linear">Lineal</option>
                            <option value="rbf">RBF (Radial)</option>
                            <option value="poly">Polinómico</option>
                          </select>
                        </div>
                      </div>
                    )}
                    {modelType === 'knn' && (
                      <div className="col-12">
                        <label className="form-label text-muted small fw-bold">N° Vecinos (K)</label>
                        <input type="number" className="form-control form-control-sm" value={knnNeighbors} onChange={(e) => setKnnNeighbors(e.target.value)} disabled={status !== 'idle'} />
                      </div>
                    )}
                    {modelType === 'lr' && (
                      <div className="row g-2">
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">Iteraciones Máx.</label>
                          <input type="number" className="form-control form-control-sm" value={lrMaxIter} onChange={(e) => setLrMaxIter(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                        <div className="col-12">
                          <label className="form-label text-muted small fw-bold">Fuerza Regularización (C)</label>
                          <input type="number" step="0.1" className="form-control form-control-sm" value={lrC} onChange={(e) => setLrC(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Split Train/Test</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
                          type="range" className="form-range" min="50" max="90" 
                          value={splitRatio} onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status !== 'idle'} style={{ accentColor: '#304d9a' }}
                        />
                        <span className="fw-bold" style={{ width: '40px' }}>{splitRatio}%</span>
                      </div>
                  </div>

                  {status === 'completed' ? (
                    <button 
                      onClick={() => { setResult(null); setSaved(null); setCurrentStep(""); setStatus("idle"); }}
                      className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                      style={{ borderColor: '#304d9a', color: 'var(--accent)' }}
                    >
                      <RefreshCw size={20} /> Nuevo Entrenamiento
                    </button>
                  ) : (
                    <button 
                      onClick={startTraining}
                      disabled={status === 'training' || !selectedDataset}
                      className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0 transition-all"
                      style={{ 
                        backgroundColor: status === 'training' ? '#cbd5e1' : '#304d9a',
                        cursor: status === 'training' ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {status === 'training' ? (
                        <><RefreshCw className="spin-animation" size={20} /> Entrenando...</>
                      ) : (
                        <><Play size={20} /> Iniciar Entrenamiento</>
                      )}
                    </button>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-grid gap-3" style={{gridTemplateColumns:"minmax(0,1fr)"}}>
              <EvaluationPanel task="classification" status={status} message={currentStep} result={result} saved={saved}/>
              </div>
          </div>
        </div>
        {/* MODAL DE GUARDADO */}
        {showSaveModal && (
            <SaveModelDialog saving={isSaving} onDismiss={() => setShowSaveModal(false)}>
              {saveMessage ? (
                  <div className={`alert ${saveMessage.type === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center gap-2`}>
                      {saveMessage.type === 'success' && <CheckCircle size={18}/>}
                      {saveMessage.text}
                  </div>
              ) : (
                  <>
                      <div className="mb-3">
                          <div className="btn-group w-100">
                              <input type="radio" name="saveMode" className="btn-check" id="new" checked={saveMode === 'new'} onChange={() => setSaveMode('new')}/>
                              <label className="btn btn-outline-primary" htmlFor="new"><PlusCircle size={16} className="me-2"/>Nuevo</label>
                              <input type="radio" name="saveMode" className="btn-check" id="exist" checked={saveMode === 'existing'} onChange={() => setSaveMode('existing')} disabled={existingModels.length === 0}/>
                              <label className="btn btn-outline-primary" htmlFor="exist"><List size={16} className="me-2"/>Existente</label>
                          </div>
                      </div>
                      {saveMode === 'new' ? (
                          <input className="form-control mb-3" aria-label="Nombre del modelo" placeholder="Nombre del modelo" value={newModelName} onChange={e => setNewModelName(e.target.value)} autoFocus />
                      ) : (
                          <ExistingModelSelect versions={existingModels} selectedId={selectedExistingModelId}
                              onSelect={setSelectedExistingModelId} />
                      )}
                      <VersionNotes changes={changes} reason={reason} setChanges={setChanges}
                          setReason={setReason} saving={isSaving} firstVersion={saveMode === 'new'} />
                      <button className="btn btn-primary w-100" onClick={confirmSaveModel} disabled={isSaving || !changes.trim() || !reason.trim()}>
                          {isSaving ? "Guardando..." : "Confirmar"}
                      </button>
                  </>
              )}
            </SaveModelDialog>
        )}

      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}