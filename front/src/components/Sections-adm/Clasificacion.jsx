import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Save, Settings, Database, 
  Brain, RefreshCw, MessageSquare, CheckCircle, Activity, BarChart2, AlertTriangle, X, PlusCircle, List
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// --- SERVICIOS ---
// Asegúrate de tener estas funciones en 'services/ModelosService.js' y 'services/datasetService.js'
import { runClassificationStream, saveTrainedModel, getModelos } from '../../services/ModelosService'; 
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

const Badge = ({ children, type = "secondary" }) => {
  const bgClass = {
    secondary: "bg-secondary",
    success: "bg-success",
    orange: "bg-warning text-dark" 
  };
  return <span className={`badge ${bgClass[type]} rounded-pill`}>{children}</span>;
};

const MODEL_TYPES = [
  { id: 'rf', name: 'Random Forest (Ensamble)', type: 'Bagging' },
  { id: 'svm', name: 'Support Vector Machine', type: 'Linear' },
  { id: 'lr', name: 'Regresión Logística', type: 'Probabilístico' },
  { id: 'knn', name: 'K-Nearest Neighbors', type: 'Instancia' },
];

export default function ClassificationView() {
  // Estados de Datos
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estados de Configuración
  const [selectedDataset, setSelectedDataset] = useState("");
  const [targetColumn, setTargetColumn] = useState(""); // COLUMNA OBJETIVO
  const [availableColumns, setAvailableColumns] = useState([]); 
  const [modelType, setModelType] = useState('rf');
  const [splitRatio, setSplitRatio] = useState(80);
  
  // Estado Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [featureImportance, setFeatureImportance] = useState([]);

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
          
          // Filtramos solo datasets de Clasificación
          const validDocs = docs.filter(doc => 
             doc.task_type === 'classification' || doc.task_type === 'supervised' || !doc.task_type
          );
    
          const formatted = validDocs.map(doc => ({
            id: doc.mongo_ref || doc._id || doc.id,
            sqlId: doc.id, 
            name: doc.nombre_configuracion || "Sin nombre",
            size: formatBytes(doc.size),
            // Si el preprocesamiento guardó el target, lo usamos directo
            target: doc.target_column 
          }));
    
          setDatasets(formatted);
          if (formatted.length > 0) handleSelectDataset(formatted[0]);

          // Cargar modelos existentes para el modal
          const modelos = await getModelos('classification');
          setExistingModels(modelos);

        } catch (error) {
          console.error("Error cargando datasets:", error);
        } finally {
          setLoadingData(false);
        }
      };    
    fetchData();
  }, []);

  // Al seleccionar dataset, intentamos determinar el target o pedir columnas
  const handleSelectDataset = async (ds) => {
      setSelectedDataset(ds.id);
      
      if(ds.target) {
          // Si ya viene definido desde Preprocesamiento
          setTargetColumn(ds.target);
          setAvailableColumns([ds.target]); // Simplificación visual
      } else {
          // Si no, pedimos preview al backend para sacar las columnas y que el usuario elija
          try {
              // Asumiendo que existe este endpoint en tu backend Node
              const res = await fetch(`http://localhost:3000/api/ingesta/documentos/${ds.sqlId}/preview?limit=1`);
              if(res.ok) {
                  const data = await res.json();
                  if(data.length > 0) {
                      const cols = Object.keys(data[0]);
                      setAvailableColumns(cols);
                      setTargetColumn(cols[cols.length - 1]); // Default: última columna suele ser target
                  }
              }
          } catch(e) { console.error("Error fetching preview cols:", e); }
      }
  };

  // 2. ENTRENAMIENTO (Conectado a Node -> Python)
  const startTraining = () => {
    if (!selectedDataset) return;
    if (!targetColumn) return alert("Debes seleccionar una Columna Objetivo (Target)");
    
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setFeatureImportance([]);
    setCurrentStep('Iniciando...');

    const config = {
        datasetId: selectedDataset,
        algorithm: modelType,
        targetColumn: targetColumn, // CRÍTICO PARA SUPERVISADO
        testSize: (100 - splitRatio) / 100
    };

    // Llamada al servicio de Node (que hace proxy a Python)
    runClassificationStream(config, (data) => {
        if (data.status === "training") {
            // Actualizar gráfico en tiempo real
            setTrainingLogs(prev => [...prev, { epoch: data.epoch, accuracy: data.accuracy }]);
            setProgress(old => Math.min(old + 10, 95));
            if(data.message) setCurrentStep(data.message);

        } else if (data.status === "completed") {
            // Resultados finales
            setFinalMetrics({
                accuracy: (data.results.metrics.accuracy * 100).toFixed(1) + '%',
                f1_weighted: data.results.metrics.f1.toFixed(3),
                precision: data.results.metrics.precision.toFixed(3),
                recall: data.results.metrics.recall.toFixed(3)
            });
            
            if (data.results.feature_importance) {
                setFeatureImportance(data.results.feature_importance);
            }

            setStatus('completed');
            setProgress(100);
            setCurrentStep('Entrenamiento finalizado.');
        }
    }, (err) => {
        setCurrentStep(`Error: ${err.message}`);
        setStatus('idle');
    });
  };

  // 3. GESTIÓN DEL MODAL DE GUARDADO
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
      if(!finalName) {
          setSaveMessage({ type: 'error', text: "Ingresa un nombre para el modelo" });
          return;
      }

      setIsSaving(true);
      try {
          const payload = {
              task_type: 'classification', // Importante para el backend routing
              nombreModelo: finalName,
              datasetId: selectedDataset,
              config: { 
                  algorithm: modelType, 
                  targetColumn: targetColumn,
                  testSize: (100 - splitRatio) / 100
              }
          };

          const res = await saveTrainedModel(payload);
          setSaveMessage({ type: 'success', text: `Modelo guardado exitosamente (v.${res.version.version})` });
          
          // Actualizar lista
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
              <Brain className="text-warning" size={28} style={{ color: '#f97316' }} />
              Clasificación Supervisada
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento de modelos predictivos categóricos.</p>
          </div>
          <div className="d-flex gap-2">
            <button 
              disabled={status !== 'completed'}
              onClick={openSaveModal}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#f97316' : '#cbd5e1' }}
            >
              <Save size={16} /> Guardar Modelo
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              {/* SELECTOR DATASET */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#f97316' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Corpus de Datos</h5>
                </div>
                
<<<<<<< HEAD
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
                              borderColor: selectedDataset === ds.id ? '#f97316' : '#dee2e6',
                              backgroundColor: selectedDataset === ds.id ? '#fff7ed' : '#fff'
                            }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#f97316' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>{ds.name}</p>
                                <small className="text-muted">{ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#f97316' }} />}
=======
                <div className="d-flex flex-column gap-2">
                    {loadingData && <div className="text-center py-4 text-muted small"><RefreshCw className="spin-animation mb-1"/> Cargando...</div>}
                    
                    {!loadingData && datasets.length === 0 && (
                        <div className="alert alert-warning small" style={{backgroundColor: '#fff7ed', color: '#c2410c', borderColor: '#fdba74'}}>
                           No hay datasets de clasificación disponibles.
                        </div>
                    )}

                    {datasets.map((ds) => (
                      <div 
                        key={ds.id}
                        onClick={() => status !== 'training' && setSelectedDataset(ds.id)}
                        className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer transition-all`}
                        style={{ 
                          borderColor: selectedDataset === ds.id ? '#f97316' : '#dee2e6',
                          backgroundColor: selectedDataset === ds.id ? '#fff7ed' : '#fff'
                        }}
                      >
                        <div className="d-flex align-items-center gap-3 overflow-hidden">
                          <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#f97316' : '#94a3b8' }} />
                          <div className="text-truncate">
                            <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>{ds.name}</p>
                            <small className="text-muted">{ds.size}</small>
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                          </div>
                        ))}
                    </div>
                )}

                {/* SELECTOR DE TARGET (Si hay columnas disponibles) */}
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

              {/* HIPERPARÁMETROS */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#f97316' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Arquitectura</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status === 'training'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>

                  <div>
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Split Train/Test</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
<<<<<<< HEAD
                          type="range" className="form-range" min="50" max="90" 
                          value={splitRatio} onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status !== 'idle'} style={{ accentColor: '#f97316' }}
=======
                          type="range" 
                          className="form-range"
                          min="50" max="90" 
                          value={splitRatio} 
                          onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status === 'training'}
                          style={{ accentColor: '#f97316' }}
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                        />
                        <span className="fw-bold" style={{ width: '40px' }}>{splitRatio}%</span>
                      </div>
                  </div>

<<<<<<< HEAD
                  <button 
                    onClick={startTraining}
                    disabled={status === 'training' || !selectedDataset}
                    className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0 transition-all"
                    style={{ 
                      backgroundColor: status === 'training' ? '#cbd5e1' : '#ea580c',
                      cursor: status === 'training' ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {status === 'training' ? <><RefreshCw className="spin-animation" size={20} /> Entrenando...</> : <><Play size={20} /> Iniciar Entrenamiento</>}
                  </button>
=======
                  {status === 'completed' ? (
                    <button 
                      onClick={startTraining}
                      className="btn btn-outline-warning w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                      style={{ color: '#f97316', borderColor: '#f97316' }}
                    >
                      <RefreshCw size={20} /> Realizar nuevo entrenamiento
                    </button>
                  ) : (
                    <button 
                      onClick={startTraining}
                      disabled={status === 'training' || !selectedDataset}
                      className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0 transition-all"
                      style={{ 
                        backgroundColor: status === 'training' ? '#cbd5e1' : '#ea580c',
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
>>>>>>> 180cbb4e836df954bef1745aec18ccb4c3cf0b3c
                </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA: VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-4">
            
              {/* MONITOR */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#ea580c' }}></div>}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Monitor de Entrenamiento</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Listo</Badge> Esperando inicio...</>}
                       {status === 'training' && <><Badge type="orange">Procesando</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Finalizado</Badge> Modelo entrenado con éxito.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#ea580c' }}>
                        {trainingLogs.length > 0 ? (trainingLogs[trainingLogs.length - 1].accuracy * 100).toFixed(1) + '%' : '0.0%'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Accuracy Actual</div>
                   </div>
                 </div>

                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '300px' }}>
                   {trainingLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <Activity size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Inicia el entrenamiento para ver métricas en tiempo real</p>
                     </div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trainingLogs}>
                         <defs>
                           <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="epoch" hide />
                         <YAxis domain={[0, 1]} hide />
                         <Tooltip />
                         <Area type="monotone" dataKey="accuracy" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorAcc)" isAnimationActive={false} />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>
              </Card>

              {/* RESULTADOS FINALES */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  <div className="col-md-6">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" /> Resultados Globales
                      </h5>
                      <div className="d-flex flex-column gap-3">
                        <div className="p-3 bg-opacity-10 rounded border" style={{ backgroundColor: '#fff7ed', borderColor: '#fed7aa' }}>
                          <div className="d-flex justify-content-between align-items-end">
                            <div>
                               <div className="h3 fw-bold mb-0" style={{ color: '#c2410c' }}>{finalMetrics.accuracy}</div>
                               <div className="text-uppercase fw-bold opacity-75" style={{ fontSize: '0.7rem', color: '#c2410c' }}>Accuracy Final</div>
                            </div>
                            <Activity size={24} style={{ color: '#c2410c', opacity: 0.5 }} />
                          </div>
                        </div>
                        <div className="row g-3">
                            <div className="col-6"><div className="p-3 bg-light rounded border"><div className="h5 fw-bold text-dark mb-0">{finalMetrics.f1_weighted}</div><div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>F1 Score</div></div></div>
                            <div className="col-6"><div className="p-3 bg-light rounded border"><div className="h5 fw-bold text-dark mb-0">{finalMetrics.recall}</div><div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Recall</div></div></div>
                        </div>
                      </div>
                    </Card>
                  </div>

                  <div className="col-md-6">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <BarChart2 size={18} className="text-secondary" /> Importancia Variables
                      </h5>
                      <div style={{ height: '240px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={featureImportance} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="name" width={100} style={{ fontSize: '11px', fontWeight: 500 }} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ fontSize: '12px' }} />
                            <Bar dataKey="value" name="Importancia" fill="#ea580c" radius={[0, 4, 4, 0]} barSize={12} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </Card>
                  </div>
                </div>
              )}
            </div>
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
                                    <input className="form-control mb-3" placeholder="Nombre del modelo (Ej: Churn Clientes v1)" value={newModelName} onChange={e => setNewModelName(e.target.value)} autoFocus />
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
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}