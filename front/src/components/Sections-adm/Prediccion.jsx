import React, { useState, useEffect } from 'react';
import { 
  Play, Save, Settings, Database, 
  Cpu, RefreshCw, MessageSquare, CheckCircle, Activity, BarChart2, X, PlusCircle, List
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ScatterChart, Scatter
} from 'recharts';

// --- SERVICIOS ---
import { runPredictionStream, saveTrainedModel, getModelos } from '../../services/ModelosService'; 
import { getDocumentosProcesados } from '../../services/datasetService';

// --- HELPER LOCAL ---
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// --- COMPONENTES UI ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">{children}</div>
  </div>
);

const MODEL_TYPES = [
  { id: 'lr', name: 'Regresión Lineal', type: 'Simple' },
  { id: 'rf', name: 'Random Forest Regressor', type: 'Ensamble' },
  { id: 'ridge', name: 'Ridge Regression', type: 'Regularizado' },
];

export default function PredictionView() {
  // Estados de Datos
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estados de Configuración
  const [selectedDataset, setSelectedDataset] = useState("");
  const [targetColumn, setTargetColumn] = useState("");
  const [availableColumns, setAvailableColumns] = useState([]); 
  const [modelType, setModelType] = useState('rf');
  const [splitRatio, setSplitRatio] = useState(80);
  const [epochs, setEpochs] = useState(50);
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [scatterData, setScatterData] = useState([]);

  // --- ESTADOS MODAL GUARDADO ---
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [existingModels, setExistingModels] = useState([]);
  const [saveMode, setSaveMode] = useState('new');
  const [newModelName, setNewModelName] = useState('');
  const [selectedExistingModelName, setSelectedExistingModelName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  // 1. CARGA INICIAL
  useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProcesados();
          
          // Filtramos solo datasets de Predicción/Regresión
          const validDocs = docs.filter(doc => 
             doc.task_type === 'prediction' || doc.type === 'supervised' || !doc.task_type
          );
    
          const formatted = validDocs.map(doc => ({
            id: doc.mongo_ref || doc._id || doc.id,
            sqlId: doc.id,
            name: doc.nombre_configuracion || "Sin nombre",
            size: formatBytes(doc.size),
            target: doc.target_column 
          }));
    
          setDatasets(formatted);
          if (formatted.length > 0) handleSelectDataset(formatted[0]);

          const modelos = await getModelos('prediction');
          setExistingModels(modelos);

        } catch (error) {
          console.error("Error cargando datasets:", error);
        } finally {
          setLoadingData(false);
        }
      };    
    fetchData();
  }, []);

  // Al seleccionar dataset
  const handleSelectDataset = async (ds) => {
      setSelectedDataset(ds.id);
      
      if(ds.target) {
          setTargetColumn(ds.target);
          setAvailableColumns([ds.target]); 
      } else {
          try {
              const res = await fetch(`http://localhost:3000/api/ingesta/documentos/${ds.sqlId}/preview?limit=1`);
              if(res.ok) {
                  const data = await res.json();
                  if(data.length > 0) {
                      const cols = Object.keys(data[0]);
                      setAvailableColumns(cols);
                      setTargetColumn(cols[cols.length - 1]); 
                  }
              }
          } catch(e) { console.error(e); }
      }
  };

  // 2. ENTRENAMIENTO (Node Proxy)
  const startTraining = () => {
    if (!selectedDataset) return;
    if (!targetColumn) return alert("Falta columna objetivo");

    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setCurrentStep('Iniciando...');

    const config = {
        datasetId: selectedDataset,
        algorithm: modelType,
        targetColumn: targetColumn,
        testSize: (100 - splitRatio) / 100,
        epochs: epochs 
    };

    runPredictionStream(config, (data) => {
        if (data.status === "training") {
            setTrainingLogs(prev => [...prev, { 
                epoch: data.epoch, 
                loss: data.train_loss, 
                val_loss: data.val_loss
            }]);
            
            const pct = Math.min((data.epoch / epochs) * 100, 95);
            setProgress(pct);
            
            if(data.message) setCurrentStep(data.message);
            else setCurrentStep(`Epoca ${data.epoch}/${epochs}`);

        } else if (data.status === "completed") {
            setFinalMetrics({
                r2: data.metrics.r2_score,
                mae: data.metrics.mae,
                mse: data.metrics.mse,
                trainingTime: data.metrics.time 
            });

            const scatter = data.scatter_data.map(pt => ({
                x: pt.real,
                y: pt.pred
            }));
            setScatterData(scatter);

            setStatus('completed');
            setProgress(100);
            setCurrentStep('Entrenamiento finalizado.');
        }
    }, (err) => {
        setCurrentStep(`Error: ${err.message}`);
        setStatus('idle');
    });
  };

  // 3. GUARDADO (MODAL)
  const openSaveModal = () => {
      setShowSaveModal(true); 
      setSaveMessage(null); 
      setNewModelName('');
      if(existingModels.length > 0) { 
          setSaveMode('new'); 
          setSelectedExistingModelName(existingModels[0].nombre_modelo); 
      } else { 
          setSaveMode('new'); 
      }
  };

  const confirmSaveModel = async () => {
      let finalName = saveMode === 'new' ? newModelName : selectedExistingModelName;
      if(!finalName) return;

      setIsSaving(true);
      try {
          const payload = {
              task_type: 'prediction', 
              nombreModelo: finalName,
              datasetId: selectedDataset,
              config: { 
                  algorithm: modelType, 
                  targetColumn: targetColumn,
                  testSize: (100 - splitRatio) / 100,
                  epochs: epochs
              }
          };

          const res = await saveTrainedModel(payload);
          setSaveMessage({ type: 'success', text: `Modelo guardado (v.${res.version.version})` });
          const updated = await getModelos('prediction');
          setExistingModels(updated);
          setTimeout(() => setShowSaveModal(false), 2000);

      } catch(e) {
          setSaveMessage({ type: 'error', text: e.message });
      } finally {
          setIsSaving(false);
      }
  };

  // --- RENDERIZADO ---
  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Cpu className="text-primary" size={28} />
              Predicción Numérica
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento de modelos de regresión (valores continuos).</p>
          </div>
          <div className="d-flex gap-2">
            <button 
              disabled={status !== 'completed'}
              onClick={openSaveModal}
              className={`btn d-flex align-items-center gap-2 text-white ${status === 'completed' ? 'btn-success' : 'btn-secondary disabled'}`}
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
                  <Database className="text-primary" size={20} />
                  <h5 className="mb-0 fw-bold">1. Dataset</h5>
                </div>
                
                {loadingData ? (
                    <div className="text-center py-4 text-muted small"><RefreshCw className="spin-animation mb-1"/> Cargando...</div>
                ) : (
                    <div className="d-flex flex-column gap-2" style={{maxHeight: '200px', overflowY: 'auto'}}>
                        {datasets.map((ds) => (
                          <div 
                            key={ds.id}
<<<<<<< HEAD
                            onClick={() => status === 'idle' && handleSelectDataset(ds)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer transition-all`}
                            style={{ 
                              borderColor: selectedDataset === ds.id ? '#0d6efd' : '#dee2e6',
                              backgroundColor: selectedDataset === ds.id ? '#eff6ff' : '#fff'
                            }}
=======
                            onClick={() => status !== 'training' && setSelectedDataset(ds.id)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                              selectedDataset === ds.id 
                                ? 'border-primary bg-primary bg-opacity-10' 
                                : 'border-light bg-white'
                            } ${status === 'training' ? 'opacity-50 pe-none' : ''}`}
                            style={{ cursor: status === 'training' ? 'default' : 'pointer' }}
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#0d6efd' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>{ds.name}</p>
                                <small className="text-muted">{ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} className="text-primary" />}
                          </div>
                        ))}
                    </div>
                )}

                {/* SELECTOR TARGET */}
                <div className="mt-3">
                    <label className="form-label small fw-bold text-muted">Columna Objetivo</label>
                    <select 
                        className="form-select border-primary bg-light" 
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
                  <Settings className="text-primary" size={20} />
                  <h5 className="mb-0 fw-bold">2. Hiperparámetros</h5>
                </div>
                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
<<<<<<< HEAD
                    <select value={modelType} onChange={(e) => setModelType(e.target.value)} disabled={status !== 'idle'} className="form-select">
                      {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
=======
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status === 'training'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.type})</option>
                      ))}
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                    </select>
                  </div>
                  <div className="row g-3">
                    <div className="col-6">
<<<<<<< HEAD
                        <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Train Split</label>
                        <div className="d-flex align-items-center gap-2">
                            <input type="range" className="form-range" min="50" max="90" value={splitRatio} onChange={(e) => setSplitRatio(e.target.value)} disabled={status !== 'idle'} />
                            <span className="fw-bold" style={{ width: '30px' }}>{splitRatio}%</span>
                        </div>
                    </div>
                    <div className="col-6">
                        <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Epochs</label>
                        <input type="number" className="form-control" value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} disabled={status !== 'idle'} />
                    </div>
                  </div>
                  <button onClick={startTraining} disabled={status === 'training' || !selectedDataset} 
                    className="btn w-100 btn-primary text-white fw-bold">
                    {status === 'training' ? <><RefreshCw className="spin-animation me-2"/> Entrenando...</> : <><Play className="me-2" size={18}/> Iniciar</>}
                  </button>
=======
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Train/Test Split</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
                          type="range" 
                          className="form-range"
                          min="50" max="90" 
                          value={splitRatio} 
                          onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status === 'training'}
                        />
                        <span className="fw-bold" style={{ width: '40px' }}>{splitRatio}%</span>
                      </div>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Epochs</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={epochs}
                        onChange={(e) => setEpochs(Number(e.target.value))}
                        disabled={status === 'training'}
                      />
                    </div>
                  </div>

                   {/* Advanced Params (Conditional) */}
                   {['lstm', 'xg'].includes(modelType) && (
                     <div className="pt-3 border-top mt-2">
                       <div className="d-flex justify-content-between align-items-center mb-2">
                         <label className="form-label text-uppercase text-muted fw-bold mb-0" style={{ fontSize: '0.75rem' }}>Learning Rate</label>
                         <small className="text-muted font-monospace">{learningRate}</small>
                       </div>
                       <input 
                          type="range" 
                          className="form-range"
                          min="0.001" max="0.1" step="0.001"
                          value={learningRate} 
                          onChange={(e) => setLearningRate(e.target.value)}
                          disabled={status === 'training'}
                        />
                     </div>
                   )}

                  {status === 'completed' ? (
                    <button 
                      onClick={startTraining}
                      className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                    >
                      <RefreshCw size={20} /> Realizar nuevo entrenamiento
                    </button>
                  ) : (
                    <button 
                      onClick={startTraining}
                      disabled={status === 'training'}
                      className={`btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 ${
                        status === 'training' ? 'btn-light text-muted border' : 'btn-primary'
                      }`}
                    >
                      {status === 'training' ? (
                        <>
                          <RefreshCw className="spin-animation" size={20} /> Entrenando...
                        </>
                      ) : (
                        <>
                          <Play size={20} /> Iniciar Entrenamiento
                        </>
                      )}
                    </button>
                  )}
                  <style>{`
                    .spin-animation { animation: spin 1s linear infinite; }
                    @keyframes spin { 100% { transform: rotate(360deg); } }
                  `}</style>
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                </div>
              </Card>
            </div>
          </div>

          {/* VISUALIZACIÓN */}
          <div className="col-lg-8">
             <Card className="mb-4 position-relative overflow-hidden">
                 {status === 'training' && <div className="position-absolute top-0 start-0 bg-primary" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease' }}></div>}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <h4 className="fw-bold mb-1">Pérdida (Loss)</h4>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0 text-primary">
                        {trainingLogs.length > 0 ? (trainingLogs[trainingLogs.length - 1].loss || 0).toFixed(4) : '0.0000'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>MSE Actual</div>
                   </div>
                 </div>

                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '300px' }}>
                   {trainingLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <Activity size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Esperando datos...</p>
                     </div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trainingLogs}>
                         <defs>
                           <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="epoch" hide />
                         <YAxis hide domain={['auto', 'auto']} />
                         <Tooltip />
                         <Area type="monotone" dataKey="loss" stroke="#0d6efd" strokeWidth={2} fillOpacity={1} fill="url(#colorLoss)" isAnimationActive={false} />
                         <Area type="monotone" dataKey="val_loss" stroke="#ffc107" strokeWidth={2} fillOpacity={0} strokeDasharray="5 5" isAnimationActive={false} />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>
             </Card>

             {status === 'completed' && finalMetrics && (
               <div className="row g-4">
                 <div className="col-md-6">
                   <Card className="h-100">
                     <h5 className="fw-bold mb-4 d-flex align-items-center gap-2"><CheckCircle size={18} className="text-success" /> Métricas</h5>
                     <div className="row g-3">
                       <div className="col-6"><div className="p-3 bg-light rounded border"><div className="h4 fw-bold text-primary mb-0">{finalMetrics.r2}</div><div className="text-muted small fw-bold">R² Score</div></div></div>
                       <div className="col-6"><div className="p-3 bg-light rounded border"><div className="h4 fw-bold text-dark mb-0">{finalMetrics.mae}</div><div className="text-muted small fw-bold">MAE</div></div></div>
                       <div className="col-12"><div className="p-3 bg-light rounded border"><div className="h5 fw-bold text-dark mb-0">{finalMetrics.mse}</div><div className="text-muted small fw-bold">MSE</div></div></div>
                     </div>
                   </Card>
                 </div>

                 <div className="col-md-6">
                   <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2"><BarChart2 size={18} className="text-secondary" /> Real vs Predicción</h5>
                       <div style={{ height: '200px' }}>
                           <ResponsiveContainer width="100%" height="100%">
                               <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -10 }}>
                                   <CartesianGrid strokeDasharray="3 3" />
                                   <XAxis type="number" dataKey="x" name="Real" fontSize={10} tickLine={false} axisLine={false} />
                                   <YAxis type="number" dataKey="y" name="Pred" fontSize={10} tickLine={false} axisLine={false} />
                                   <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                   <Scatter name="Resultados" data={scatterData} fill="#0d6efd" shape="circle" />
                               </ScatterChart>
                           </ResponsiveContainer>
                       </div>
                   </Card>
                 </div>
               </div>
             )}
          </div>
        </div>

        {/* MODAL DE GUARDADO */}
        {showSaveModal && (
            <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                <div className="card shadow-lg border-0" style={{ width: '500px' }}>
                    <div className="card-header bg-white d-flex justify-content-between align-items-center">
                        <h5 className="mb-0 fw-bold">Guardar Modelo</h5>
                        <button className="btn btn-link text-muted p-0" onClick={() => setShowSaveModal(false)}><X size={24}/></button>
                    </div>
                    <div className="card-body">
                        {saveMessage ? (
                            <div className={`alert ${saveMessage.type === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center gap-2`}>
                                {saveMessage.type === 'success' && <CheckCircle size={18}/>}
                                {saveMessage.text}
                            </div>
                        ) : (
                            <>
                                <div className="mb-3">
                                    <div className="btn-group w-100">
                                        <input type="radio" className="btn-check" id="new" checked={saveMode === 'new'} onChange={() => setSaveMode('new')}/>
                                        <label className="btn btn-outline-primary" htmlFor="new"><PlusCircle size={16} className="me-2"/>Nuevo</label>
                                        <input type="radio" className="btn-check" id="exist" checked={saveMode === 'existing'} onChange={() => setSaveMode('existing')} disabled={existingModels.length === 0}/>
                                        <label className="btn btn-outline-primary" htmlFor="exist"><List size={16} className="me-2"/>Existente</label>
                                    </div>
                                </div>
                                {saveMode === 'new' ? (
                                    <input className="form-control mb-3" placeholder="Nombre (Ej: Predicción Ventas 2024)" value={newModelName} onChange={e => setNewModelName(e.target.value)} autoFocus />
                                ) : (
                                    <select className="form-select mb-3" value={selectedExistingModelName} onChange={e => setSelectedExistingModelName(e.target.value)}>
                                        <option value="">Selecciona...</option>
                                        {existingModels.map(m => <option key={m.id} value={m.nombre_modelo}>{m.nombre_modelo} (v.{m.version})</option>)}
                                    </select>
                                )}
                                <button className="btn btn-primary w-100" onClick={confirmSaveModel} disabled={isSaving}>
                                    {isSaving ? "Guardando..." : "Confirmar"}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )}

      </div>
      <style>{`.spin-animation { animation: spin 1s linear infinite; }`}</style>
    </div>
  );
}