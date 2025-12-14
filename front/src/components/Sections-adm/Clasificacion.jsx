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
  Brain, // Cambiado Cpu por Brain para NLP
  RefreshCw,
  FileText,
  MessageSquare,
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
  BarChart,
  Bar,
  Legend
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

// --- Componentes UI Reutilizables ---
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
    warning: "bg-warning text-dark",
    orange: "bg-orange text-white" // Custom badge
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'orange' ? { backgroundColor: '#f97316' } : {}}>
      {children}
    </span>
  );
};

// --- Datos Simulados para NLP ---

const AVAILABLE_DATASETS = [
  { id: 'triage_2023', name: 'triage_historico_textos.csv', rows: 85000, size: '12.4 MB', type: 'NLP' },
  { id: 'clinical_notes', name: 'notas_clinicas_urgencias.jsonl', rows: 45200, size: '28.1 MB', type: 'NLP' },
  { id: 'synth_data', name: 'datos_sinteticos_esi.csv', rows: 10000, size: '1.5 MB', type: 'Augmented' },
];

const MODEL_TYPES = [
  { id: 'bert', name: 'BioBERT (Pre-entrenado)', type: 'Transformer' },
  { id: 'lstm', name: 'Bi-LSTM + Attention', type: 'Deep Learning' },
  { id: 'svm', name: 'TF-IDF + SVM Linear', type: 'Clásico' },
  { id: 'rf', name: 'Random Forest Classifier', type: 'Ensamble' },
];

export default function App() {
  // 1. ESTADO DE DATASETS (En lugar de la constante)
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(AVAILABLE_DATASETS[0].id);
  const [modelType, setModelType] = useState('bert');
  const [splitRatio, setSplitRatio] = useState(80);
  const [epochs, setEpochs] = useState(10); // Menos epochs para BERT usualmente
  const [learningRate, setLearningRate] = useState(0.0002); // LR más bajo para fine-tuning
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [classPerformance, setClassPerformance] = useState([]);

  // Referencias
  const progressInterval = useRef(null);

  // 2. CARGAR Y FILTRAR DATASETS AL INICIO
  useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProce();
            
          // A. FILTRADO: Solo traemos los que sean de tipo 'clustering'
          const clusteringDocs = docs.filter(doc => doc.task_type === 'classification');
    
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

  // Función para simular entrenamiento NLP
  const startTraining = () => {
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    
    let currentEpoch = 0;
    const totalEpochs = epochs; 
    
    // Generar datos aleatorios para gráfico de barras final (Performance por clase ESI)
    const tempClassPerf = [
      { name: 'ESI 1 (Resuscitación)', precision: 0.95, recall: 0.98, f1: 0.96 },
      { name: 'ESI 2 (Emergencia)', precision: 0.88, recall: 0.85, f1: 0.86 },
      { name: 'ESI 3 (Urgencia)', precision: 0.78, recall: 0.82, f1: 0.80 },
      { name: 'ESI 4 (Menos Urgente)', precision: 0.85, recall: 0.80, f1: 0.82 },
      { name: 'ESI 5 (No Urgente)', precision: 0.92, recall: 0.90, f1: 0.91 },
    ];
    // Añadir un poco de ruido aleatorio
    const randomizedPerf = tempClassPerf.map(item => ({
      ...item,
      precision: +(item.precision + (Math.random() * 0.05 - 0.025)).toFixed(2),
      recall: +(item.recall + (Math.random() * 0.05 - 0.025)).toFixed(2),
      f1: +(item.f1 + (Math.random() * 0.05 - 0.025)).toFixed(2),
    }));
    setClassPerformance(randomizedPerf);

    progressInterval.current = setInterval(() => {
      currentEpoch += 1;
      const progressPercent = (currentEpoch / totalEpochs) * 100;
      
      // Simular Accuracy subiendo y Loss bajando
      // Accuracy empieza en 0.4 y sube a 0.9
      const baseAcc = 0.4 + (0.5 * (1 - Math.exp(-0.3 * currentEpoch)));
      const simulatedAcc = baseAcc + (Math.random() * 0.02);
      const simulatedValAcc = baseAcc - 0.03 + (Math.random() * 0.02); // Val acc un poco menor

      // Loss empieza en 1.5 y baja a 0.2
      const simulatedLoss = 1.5 * Math.exp(-0.2 * currentEpoch) + 0.1;
      
      const newLog = {
        epoch: currentEpoch,
        loss: simulatedLoss.toFixed(3),
        accuracy: simulatedAcc.toFixed(3),
        val_accuracy: simulatedValAcc.toFixed(3)
      };

      setTrainingLogs(prev => [...prev, newLog]);
      setProgress(progressPercent);

      if (progressPercent < 15) setCurrentStep('Tokenizando textos y generando embeddings...');
      else if (progressPercent < 85) setCurrentStep(`Fine-tuning capas de atención (Epoch ${currentEpoch}/${totalEpochs})...`);
      else setCurrentStep('Calculando matriz de confusión y F1-Scores...');

      if (currentEpoch >= totalEpochs) {
        clearInterval(progressInterval.current);
        finishTraining();
      }
    }, 400); // Un poco más lento para dar sensación de NLP pesado
  };

  const finishTraining = () => {
    setStatus('completed');
    setCurrentStep('Entrenamiento NLP finalizado.');
    
    setFinalMetrics({
      accuracy: '0.89',
      f1_weighted: '0.87',
      log_loss: '0.24',
      trainingTime: '18m 45s' // NLP toma más tiempo
    });
  };

  useEffect(() => {
    return () => clearInterval(progressInterval.current);
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header Específico para Clasificación NLP */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Brain className="text-warning" size={28} style={{ color: '#f97316' }} />
              Entrenamiento Clasificador Triage (NLP)
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento de modelos de lenguaje para clasificación de urgencia ESI basada en texto clínico.</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Parámetros NLP</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#f97316' : '#cbd5e1' }}
            >
              <Save size={16} />
              Guardar Modelo v3.0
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
                  <Database style={{ color: '#f97316' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Corpus de Texto</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Dataset Clínico</label>
                  
                  {/* --- LÓGICA DINÁMICA --- */}
                  
                  {loadingData ? (
                      // A. ESTADO DE CARGA
                      <div className="text-center py-4 text-muted">
                          <RefreshCw className="spin-animation mb-2" />
                          <p className="small mb-0">Buscando corpus de texto...</p>
                      </div>
                  ) : datasets.length === 0 ? (
                      // B. ESTADO VACÍO
                      <div className="alert alert-warning d-flex align-items-start gap-2 small p-3" style={{ backgroundColor: '#fff7ed', borderColor: '#fed7aa', color: '#9a3412' }}>
                          <AlertTriangle size={20} className="flex-shrink-0 mt-1" />
                          <div>
                              <strong>No hay datasets disponibles.</strong>
                              <div className="mt-1">
                                  Para entrenar NLP, debes subir y procesar un archivo seleccionando el modelo <b>"Clasificación"</b>.
                              </div>
                          </div>
                      </div>
                  ) : (
                      // C. LISTA DE DATASETS
                      <div className="d-flex flex-column gap-2">
                        {datasets.map((ds) => (
                          <div 
                            key={ds.id}
                            onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                              selectedDataset === ds.id 
                                ? 'bg-warning bg-opacity-10' // Base Bootstrap amarillo tenue
                                : 'border-light bg-white'
                            } ${status !== 'idle' ? 'opacity-50 pe-none' : ''}`}
                            style={{ 
                              // Sobreescribimos el borde y fondo con el Naranja específico (#f97316)
                              borderColor: selectedDataset === ds.id ? '#f97316' : '#dee2e6',
                              backgroundColor: selectedDataset === ds.id ? '#fff7ed' : '#fff', // Naranja muy claro
                              cursor: status === 'idle' ? 'pointer' : 'default' 
                            }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#f97316' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>
                                  {ds.name}
                                </p>
                                <small className="text-muted">{ds.rows} registros • {ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#f97316' }} />}
                          </div>
                        ))}
                      </div>
                  )}
                </div>
              </Card>

              {/* Model Configuration */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#f97316' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Arquitectura del Modelo</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo NLP</label>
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
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Train/Val Split</label>
                      <div className="d-flex align-items-center gap-2">
                        <input 
                          type="range" 
                          className="form-range"
                          min="50" max="90" 
                          value={splitRatio} 
                          onChange={(e) => setSplitRatio(e.target.value)}
                          disabled={status !== 'idle'}
                          style={{ accentColor: '#f97316' }}
                        />
                        <span className="fw-bold" style={{ width: '40px' }}>{splitRatio}%</span>
                      </div>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Fine-tune Epochs</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={epochs}
                        onChange={(e) => setEpochs(Number(e.target.value))}
                        disabled={status !== 'idle'}
                      />
                    </div>
                  </div>

                   {/* Advanced Params */}
                   <div className="pt-3 border-top mt-2">
                     <div className="d-flex justify-content-between align-items-center mb-2">
                       <label className="form-label text-uppercase text-muted fw-bold mb-0" style={{ fontSize: '0.75rem' }}>Learning Rate (AdamW)</label>
                       <small className="text-muted font-monospace">{learningRate}</small>
                     </div>
                     <input 
                        type="range" 
                        className="form-range"
                        min="0.0001" max="0.01" step="0.0001"
                        value={learningRate} 
                        onChange={(e) => setLearningRate(e.target.value)}
                        disabled={status !== 'idle'}
                      />
                   </div>

                  <button 
                    onClick={startTraining}
                    disabled={status === 'training'}
                    className={`btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0`}
                    style={{ 
                      backgroundColor: status === 'training' ? '#cbd5e1' : '#ea580c',
                      cursor: status === 'training' ? 'not-allowed' : 'pointer'
                    }}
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
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#ea580c' }}></div>
                 )}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Monitor de Entrenamiento</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Listo</Badge> Esperando inicio...</>}
                       {status === 'training' && <><Badge type="orange">Entrenando</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Finalizado</Badge> Modelo covergió correctamente.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#ea580c' }}>
                        {trainingLogs.length > 0 ? (trainingLogs[trainingLogs.length - 1].accuracy * 100).toFixed(1) + '%' : '0.0%'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Current Accuracy</div>
                   </div>
                 </div>

                 {/* Chart Area - Accuracy Curve */}
                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '300px' }}>
                   {trainingLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <Activity size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Inicia el entrenamiento para ver curvas de aprendizaje</p>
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
                            formatter={(value) => [value, '']}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="accuracy" 
                            name="Train Acc"
                            stroke="#f97316" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorAcc)" 
                            isAnimationActive={false}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="val_accuracy" 
                            name="Val Acc"
                            stroke="#334155" 
                            strokeWidth={2}
                            strokeDasharray="4 4"
                            fillOpacity={0} 
                            isAnimationActive={false}
                          />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>

                 <div className="d-flex justify-content-center gap-4 mt-3 small text-muted">
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: '#f97316' }}></div> Training Accuracy</div>
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle bg-dark" style={{ width: '10px', height: '10px' }}></div> Validation Accuracy</div>
                 </div>
              </Card>

              {/* Results Section */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  
                  {/* Metrics Card */}
                  <div className="col-md-5">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" />
                        Métricas Globales
                      </h5>
                      <div className="d-flex flex-column gap-3">
                        <div className="p-3 bg-opacity-10 rounded border" style={{ backgroundColor: '#fff7ed', borderColor: '#fed7aa' }}>
                          <div className="d-flex justify-content-between align-items-end">
                            <div>
                               <div className="h3 fw-bold mb-0" style={{ color: '#c2410c' }}>{finalMetrics.accuracy}</div>
                               <div className="text-uppercase fw-bold opacity-75" style={{ fontSize: '0.7rem', color: '#c2410c' }}>Accuracy Total</div>
                            </div>
                            <Activity size={24} style={{ color: '#c2410c', opacity: 0.5 }} />
                          </div>
                        </div>
                        
                        <div className="row g-3">
                            <div className="col-6">
                                <div className="p-3 bg-light rounded border">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.f1_weighted}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>F1 Weighted</div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="p-3 bg-light rounded border">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.log_loss}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Log Loss</div>
                                </div>
                            </div>
                        </div>

                         <div className="p-3 bg-light rounded border mt-auto">
                            <div className="d-flex justify-content-between">
                                <span className="text-muted small fw-bold">Tiempo de entrenamiento:</span>
                                <span className="text-dark small fw-bold">{finalMetrics.trainingTime}</span>
                            </div>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Class Performance Chart */}
                  <div className="col-md-7">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <BarChart2 size={18} className="text-secondary" />
                        Rendimiento por Nivel ESI
                      </h5>
                      <div style={{ height: '240px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={classPerformance}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" domain={[0, 1]} hide />
                            <YAxis type="category" dataKey="name" width={100} style={{ fontSize: '11px', fontWeight: 500 }} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ fontSize: '12px' }} />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Bar dataKey="precision" name="Precisión" fill="#cbd5e1" radius={[0, 4, 4, 0]} barSize={8} />
                            <Bar dataKey="recall" name="Recall" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={8} />
                            <Bar dataKey="f1" name="F1-Score" fill="#ea580c" radius={[0, 4, 4, 0]} barSize={8} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-center text-muted small mt-2 mb-0">El modelo muestra alta sensibilidad para casos críticos (ESI 1 & 2).</p>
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