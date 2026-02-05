import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Save, Settings, Database, 
  Brain, RefreshCw, MessageSquare, CheckCircle, Activity, BarChart2, AlertTriangle
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";
// CONEXIÓN REAL AL BACKEND DE CLASIFICACIÓN (Puerto 8008 o Nginx)
const CLASSIFY_API = process.env.CLASSIFY_API_URL || "http://localhost:8008/api/classify-stream";

// --- SERVICIOS ---
const getDocumentosProce = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentosprocesados`);
  if (!res.ok) throw new Error("Error al obtener documentos");
  return await res.json();
};

const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// --- UI COMPONENTS ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">{children}</div>
  </div>
);

const Badge = ({ children, type = "secondary" }) => {
  const bgClass = {
    secondary: "bg-secondary",
    success: "bg-success",
    orange: "bg-orange text-white" 
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'orange' ? { backgroundColor: '#f97316' } : {}}>
      {children}
    </span>
  );
};

// Mapeamos los modelos del Frontend a los que soporta tu backend Python
const MODEL_TYPES = [
  { id: 'rf', name: 'Random Forest (Ensamble)', type: 'Bagging' },
  { id: 'svm', name: 'Support Vector Machine', type: 'Linear' },
  { id: 'lr', name: 'Regresión Logística', type: 'Probabilístico' },
  { id: 'knn', name: 'K-Nearest Neighbors', type: 'Instancia' },
];

export default function App() {
  // Estados de Datos
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estados de Configuración
  const [selectedDataset, setSelectedDataset] = useState("");
  const [modelType, setModelType] = useState('rf');
  const [splitRatio, setSplitRatio] = useState(80);
  const [learningRate, setLearningRate] = useState(0.001); // (Visual, feature request futura)
  
  // Estado Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Resultados Reales
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [featureImportance, setFeatureImportance] = useState([]);

  // 1. CARGA REAL DE DATASETS
  useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProce();
          
          // Filtramos documentos de Clasificación (NLP o Tabular)
          const validDocs = docs.filter(doc => 
             doc.task_type === 'classification' || doc.task_type === 'supervised'
          );
    
          const formatted = validDocs.map(doc => ({
            // CRÍTICO: Usamos mongo_ref para que Python encuentre el archivo
            id: doc.mongo_ref || doc._id || doc.id,
            name: doc.nombre_configuracion || "Sin nombre",
            size: formatBytes(doc.size),
            type: 'Etiquetado'
          }));
    
          setDatasets(formatted);
          if (formatted.length > 0) setSelectedDataset(formatted[0].id);

        } catch (error) {
          console.error("Error cargando datasets:", error);
        } finally {
          setLoadingData(false);
        }
      };    
    fetchData();
  }, []);

  // 2. LÓGICA DE ENTRENAMIENTO REAL (FETCH + STREAM)
  const startTraining = async () => {
    if (!selectedDataset) return;
    
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setFeatureImportance([]);
    setCurrentStep('Inicializando backend NLP...');

    try {
        // Preparamos el payload real
        const payload = {
            datasetId: selectedDataset,
            algorithm: modelType,
            testSize: (100 - splitRatio) / 100
        };

        // LLAMADA AL BACKEND REAL (Puerto 8008)
        const response = await fetch(CLASSIFY_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || "Error conectando al servicio de clasificación");
        }

        // LECTURA DEL STREAM SSE
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let loop = true;

        while(loop) {
            const { value, done } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n\n");

            for (const line of lines) {
                if (!line.startsWith("data: ")) continue;
                const jsonStr = line.replace("data: ", "").trim();
                if (!jsonStr) continue;

                try {
                    const data = JSON.parse(jsonStr);

                    if (data.status === "training") {
                        // ACTUALIZACIÓN EN VIVO
                        setTrainingLogs(prev => [...prev, { 
                            epoch: data.epoch, 
                            accuracy: data.accuracy 
                        }]);
                        // Barra de progreso basada en el mensaje del backend
                        setProgress(old => Math.min(old + 5, 95));
                        if (data.message) setCurrentStep(data.message);

                    } else if (data.status === "completed") {
                        // PROCESO FINALIZADO - GUARDAR DATOS REALES
                        setFinalMetrics({
                            accuracy: (data.results.metrics.accuracy * 100).toFixed(1) + '%',
                            f1_weighted: data.results.metrics.f1.toFixed(3),
                            precision: data.results.metrics.precision.toFixed(3),
                            recall: data.results.metrics.recall.toFixed(3)
                        });
                        
                        // Mapeamos Feature Importance para el gráfico de barras
                        if (data.results.feature_importance) {
                            setFeatureImportance(data.results.feature_importance);
                        }

                        setStatus('completed');
                        setProgress(100);
                        loop = false;

                    } else if (data.status === "error") {
                        throw new Error(data.message);
                    }
                } catch (e) {
                    console.error("Error parseando stream:", e);
                }
            }
        }

    } catch (error) {
        console.error(error);
        setCurrentStep(`Error: ${error.message}`);
        setStatus('idle');
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Brain className="text-warning" size={28} style={{ color: '#f97316' }} />
              Clasificación Supervisada (Real)
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento conectado a microservicio Python (Puerto 8008).</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Parámetros</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#f97316' : '#cbd5e1' }}
            >
              <Save size={16} />
              Guardar Modelo
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              {/* Selector de Dataset */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#f97316' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Corpus de Datos</h5>
                </div>
                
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
                          </div>
                        </div>
                        {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#f97316' }} />}
                      </div>
                    ))}
                </div>
              </Card>

              {/* Configuración del Modelo */}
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

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Split Train/Test</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
                          type="range" 
                          className="form-range"
                          min="50" max="90" 
                          value={splitRatio} 
                          onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status === 'training'}
                          style={{ accentColor: '#f97316' }}
                        />
                        <span className="fw-bold" style={{ width: '40px' }}>{splitRatio}%</span>
                      </div>
                    </div>
                    {/* Nota: Epochs es simulado en backend sklearn, pero lo dejamos visualmente */}
                    <div className="col-6">
                       <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Learning Rate</label>
                       <div className="text-end font-monospace small text-muted">{learningRate}</div>
                    </div>
                  </div>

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
                </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA: VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-4">
            
              {/* Monitor de Entrenamiento */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#ea580c' }}></div>
                 )}
                 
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

                 {/* Gráfico de Accuracy */}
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
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#6c757d' }}
                            formatter={(value) => [value.toFixed(3), 'Accuracy']}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="accuracy" 
                            stroke="#f97316" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorAcc)" 
                            isAnimationActive={false} // IMPORTANTE para streaming suave
                          />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>
              </Card>

              {/* Resultados Finales Reales */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  
                  {/* Tarjeta de Métricas */}
                  <div className="col-md-5">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" />
                        Resultados Globales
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
                            <div className="col-6">
                                <div className="p-3 bg-light rounded border">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.f1_weighted}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>F1 Score</div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="p-3 bg-light rounded border">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.recall}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Recall</div>
                                </div>
                            </div>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Gráfico de Importancia de Variables (Real del Backend) */}
                  <div className="col-md-7">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <BarChart2 size={18} className="text-secondary" />
                        Importancia de Variables (Top 10)
                      </h5>
                      <div style={{ height: '240px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={featureImportance}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="name" width={100} style={{ fontSize: '11px', fontWeight: 500 }} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ fontSize: '12px' }} />
                            <Bar dataKey="value" name="Importancia" fill="#ea580c" radius={[0, 4, 4, 0]} barSize={12} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-center text-muted small mt-2 mb-0">Variables que más influyeron en la clasificación del modelo.</p>
                    </Card>
                  </div>

                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}