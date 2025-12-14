import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Save, 
  Upload, 
  Settings, 
  Activity, 
  Database, 
  BarChart2, 
  CheckCircle,
  Cpu,
  RefreshCw,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  ScatterChart,
  Scatter


} from 'recharts';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

// --- SERVICIOS ---
const getDocumentosProce = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentosprocesados`);
  if (!res.ok) throw new Error("Error al obtener documentos");
  return await res.json();
};

// --- UTILIDADES ---
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// --- Componentes UI Reutilizables (Adaptados a Bootstrap) ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">
      {children}
    </div>
  </div>
);

const Badge = ({ children, type = "secondary" }) => {
  const bgClass = {
    secondary: "bg-secondary",
    success: "bg-success",
    primary: "bg-primary",
    warning: "bg-warning text-dark"
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---

const AVAILABLE_DATASETS = [
  { id: 'hosp_2023', name: 'camas_historico_2023.csv', rows: 14500, size: '2.4 MB' },
  { id: 'hosp_2024_q1', name: 'uci_reportes_2024_Q1.csv', rows: 4200, size: '0.8 MB' },
  { id: 'urgencias_raw', name: 'ingresos_urgencia_raw.csv', rows: 28900, size: '5.1 MB' },
];

const MODEL_TYPES = [
  { id: 'lr', name: 'Regresión Lineal Múltiple', type: 'Simple' },
  { id: 'rf', name: 'Random Forest Regressor', type: 'Ensamble' },
  { id: 'xg', name: 'XGBoost', type: 'Boosting' },
  { id: 'lstm', name: 'LSTM (Red Neuronal)', type: 'Deep Learning' },
];

export default function App() {
  // 1. ESTADO DE DATASETS (En lugar de la constante)
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(AVAILABLE_DATASETS[0].id);
  const [modelType, setModelType] = useState('rf');
  const [splitRatio, setSplitRatio] = useState(80);
  const [epochs, setEpochs] = useState(50);
  const [learningRate, setLearningRate] = useState(0.01);
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); // idle, training, completed
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [scatterData, setScatterData] = useState([]);

  // Referencias para animación
  const progressInterval = useRef(null);

   // 2. CARGAR Y FILTRAR DATASETS AL INICIO
    useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProce();
          
          // A. FILTRADO: Solo traemos los que sean de tipo 'clustering'
          const clusteringDocs = docs.filter(doc => doc.task_type === 'prediction');
  
          // B. MAPEO: Transformamos al formato visual
          const formatted = clusteringDocs.map(doc => ({
            id: doc.id,
            name: doc.nombre_configuracion || "Sin nombre",
            rows: doc.rows || 'Unknown', // Si no guardaste 'rows' en SQL, pon un placeholder o usa size
            size: formatBytes(doc.size),
            type: 'Vectorizado' // O el formato que prefieras
          }));
  
          setDatasets(formatted);
  
          // Seleccionar el primero por defecto si existe
          if (formatted.length > 0) {
            setSelectedDataset(formatted[0].id);
          }
  
        } catch (error) {
          console.error("Error cargando datasets:", error);
        } finally {
          setLoadingData(false);
        }
      };
  
      fetchData();
    }, []);

  // Función para simular entrenamiento
  const startTraining = () => {
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    
    let currentEpoch = 0;
    const totalEpochs = epochs; 
    
    // Generar datos aleatorios para Scatter plot al final
    const tempScatter = Array.from({ length: 50 }, (_, i) => ({
      x: Math.floor(Math.random() * 60) + 20, 
      y: 0 
    })).map(p => ({ ...p, y: p.x + (Math.random() * 10 - 5) })); 
    setScatterData(tempScatter);

    progressInterval.current = setInterval(() => {
      currentEpoch += 1;
      const progressPercent = (currentEpoch / totalEpochs) * 100;
      
      const simulatedLoss = 50 * Math.exp(-0.1 * currentEpoch) + (Math.random() * 2);
      const simulatedValLoss = 55 * Math.exp(-0.1 * currentEpoch) + 5 + (Math.random() * 2);
      
      const newLog = {
        epoch: currentEpoch,
        loss: simulatedLoss.toFixed(2),
        val_loss: simulatedValLoss.toFixed(2)
      };

      setTrainingLogs(prev => [...prev, newLog]);
      setProgress(progressPercent);

      if (progressPercent < 20) setCurrentStep('Preprocesando datos y normalizando features...');
      else if (progressPercent < 80) setCurrentStep(`Entrenando época ${currentEpoch}/${totalEpochs}...`);
      else setCurrentStep('Validando modelo y calculando métricas finales...');

      if (currentEpoch >= totalEpochs) {
        clearInterval(progressInterval.current);
        finishTraining();
      }
    }, 100); 
  };

  const finishTraining = () => {
    setStatus('completed');
    setCurrentStep('Entrenamiento finalizado exitosamente.');
    
    const baseR2 = modelType === 'lstm' || modelType === 'xg' ? 0.92 : 0.85;
    
    setFinalMetrics({
      r2: (baseR2 + (Math.random() * 0.05)).toFixed(3),
      mae: (2.1 + (Math.random() * 0.5)).toFixed(2),
      mse: (5.4 + (Math.random() * 1.0)).toFixed(2),
      trainingTime: '4m 12s'
    });
  };

  useEffect(() => {
    return () => clearInterval(progressInterval.current);
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Cpu className="text-primary" size={28} />
              Entrenamiento de Modelo IA
            </h1>
            <p className="text-muted mt-1 mb-0">Configura y entrena nuevos modelos para la predicción de demanda hospitalaria.</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Configuración Avanzada</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white ${status === 'completed' ? 'btn-success' : 'btn-secondary disabled'}`}
            >
              <Save size={16} />
              Guardar Versión v2.1
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              {/* Dataset Selection */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database className="text-primary" size={20} />
                  <h5 className="mb-0 fw-bold">1. Dataset de Entrenamiento</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Archivo Fuente</label>
                  
                  {/* --- INICIO DE LA LÓGICA DINÁMICA --- */}
                  
                  {loadingData ? (
                      // A. ESTADO DE CARGA
                      <div className="text-center py-4 text-muted">
                          <RefreshCw className="spin-animation mb-2" />
                          <p className="small mb-0">Buscando archivos de predicción...</p>
                      </div>
                  ) : datasets.length === 0 ? (
                      // B. ESTADO VACÍO (LO QUE PEDISTE)
                      <div className="alert alert-warning d-flex align-items-start gap-2 small p-3">
                          <AlertTriangle size={20} className="flex-shrink-0 mt-1" />
                          <div>
                              <strong>No hay archivos disponibles.</strong>
                              <div className="mt-1">
                                  Para usar este módulo, debes subir y preprocesar un archivo seleccionando el modelo <b>"Predicción"</b>.
                              </div>
                          </div>
                      </div>
                  ) : (
                      // C. LISTA DE ARCHIVOS (SI HAY DATOS)
                      <div className="d-flex flex-column gap-2">
                        {datasets.map((ds) => (
                          <div 
                            key={ds.id}
                            onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                              selectedDataset === ds.id 
                                ? 'border-primary bg-primary bg-opacity-10' 
                                : 'border-light bg-white'
                            } ${status !== 'idle' ? 'opacity-50 pe-none' : ''}`}
                            style={{ cursor: status === 'idle' ? 'pointer' : 'default' }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <FileText size={18} className={selectedDataset === ds.id ? 'text-primary' : 'text-muted'} />
                              <div className="text-truncate">
                                <p className={`mb-0 fw-medium text-truncate ${selectedDataset === ds.id ? 'text-primary' : 'text-dark'}`} style={{ fontSize: '0.9rem' }}>
                                  {ds.name}
                                </p>
                                <small className="text-muted">{ds.rows} filas • {ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} className="text-primary flex-shrink-0" />}
                          </div>
                        ))}
                      </div>
                  )}
                  
                  {/* --- FIN DE LA LÓGICA DINÁMICA --- */}
                </div>
              </Card>

              {/* Model Configuration */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings className="text-primary" size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración del Modelo</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status !== 'idle'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.type})</option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Train/Test Split</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
                          type="range" 
                          className="form-range"
                          min="50" max="90" 
                          value={splitRatio} 
                          onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status !== 'idle'}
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
                        disabled={status !== 'idle'}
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
                          disabled={status !== 'idle'}
                        />
                     </div>
                   )}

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
                  <style>{`
                    .spin-animation { animation: spin 1s linear infinite; }
                    @keyframes spin { 100% { transform: rotate(360deg); } }
                  `}</style>
                </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA: VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-4">
            
              {/* Status & Progress */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0 bg-primary" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease' }}></div>
                 )}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Monitor de Entrenamiento</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Listo</Badge> Esperando inicio...</>}
                       {status === 'training' && <><Badge type="primary">En Progreso</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Finalizado</Badge> Modelo listo para despliegue.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0">
                        {trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].loss : '0.00'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Current Loss (MSE)</div>
                   </div>
                 </div>

                 {/* Chart Area */}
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
                           <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}/>
                           </linearGradient>
                           <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#ffc107" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#ffc107" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="epoch" hide />
                         <YAxis hide domain={['auto', 'auto']} />
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#6c757d' }}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="loss" 
                            name="Training Loss"
                            stroke="#0d6efd" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorLoss)" 
                            isAnimationActive={false}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="val_loss" 
                            name="Validation Loss"
                            stroke="#ffc107" 
                            strokeWidth={2}
                            strokeDasharray="4 4"
                            fillOpacity={1} 
                            fill="url(#colorVal)" 
                            isAnimationActive={false}
                          />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>

                 <div className="d-flex justify-content-center gap-4 mt-3 small text-muted">
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle bg-primary" style={{ width: '10px', height: '10px' }}></div> Training Loss</div>
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle bg-warning" style={{ width: '10px', height: '10px' }}></div> Validation Loss</div>
                 </div>
              </Card>

              {/* Results Section (Solo visible al completar) */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  
                  {/* Metrics Card */}
                  <div className="col-md-6">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" />
                        Resultados de Evaluación
                      </h5>
                      <div className="row g-3">
                        <div className="col-6">
                          <div className="p-3 bg-primary bg-opacity-10 rounded border border-primary border-opacity-25">
                            <div className="h3 fw-bold text-primary mb-0">{finalMetrics.r2}</div>
                            <div className="text-uppercase text-primary fw-bold opacity-75" style={{ fontSize: '0.7rem' }}>R² Score</div>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="p-3 bg-warning bg-opacity-10 rounded border border-warning border-opacity-25">
                            <div className="h3 fw-bold text-warning text-dark mb-0">{finalMetrics.mae}</div>
                            <div className="text-uppercase text-warning text-dark fw-bold opacity-75" style={{ fontSize: '0.7rem' }}>MAE (Error)</div>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="p-3 bg-light rounded border">
                            <div className="h5 fw-bold text-dark mb-0">{finalMetrics.mse}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>MSE</div>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="p-3 bg-light rounded border">
                            <div className="h5 fw-bold text-dark mb-0">{finalMetrics.trainingTime}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Tiempo Total</div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Prediction vs Real Scatter */}
                  <div className="col-md-6">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <BarChart2 size={18} className="text-secondary" />
                        Real vs Predicción (Test)
                      </h5>
                      <div style={{ height: '200px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -10 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" dataKey="x" name="Real" unit=" camas" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis type="number" dataKey="y" name="Predicción" unit=" camas" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Scatter name="Resultados" data={scatterData} fill="#0d6efd" shape="circle" />
                            <Line dataKey="x" data={[{x:0, y:0}, {x:100, y:100}]} stroke="#adb5bd" strokeDasharray="3 3" dot={false} activeDot={false} legendType="none" />
                          </ScatterChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-center text-muted small mt-2 mb-0">Correlación positiva fuerte observada en conjunto de prueba.</p>
                    </Card>
                  </div>

                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}