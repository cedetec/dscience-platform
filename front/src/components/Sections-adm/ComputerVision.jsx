import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Save, 
  Upload, 
  Settings, 
  Activity, 
  Database, 
  Eye, // Icono principal para Visión
  CheckCircle,
  Scan, // Icono para escaneo/imagen
  RefreshCw,
  Image as ImageIcon, // Icono de archivo de imagen
  Aperture, // Icono de modelo/lente
  AlertCircle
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
    teal: "bg-teal text-white" // Custom badge teal
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'teal' ? { backgroundColor: '#0d9488' } : {}}>
      {children}
    </span>
  );
};

// --- Datos Simulados para Computer Vision ---

const AVAILABLE_DATASETS = [
  { id: 'chest_xray', name: 'chest_xray_pneumonia_v2.zip', rows: 5800, size: '1.2 GB', type: 'Rayos X' },
  { id: 'retina_scan', name: 'diabetic_retinopathy_fundus.tar', rows: 3200, size: '2.8 GB', type: 'Fondo de Ojo' },
  { id: 'skin_lesion', name: 'dermoscopy_melanoma_ham10000.zip', rows: 10015, size: '4.5 GB', type: 'Dermatoscopía' },
];

const MODEL_TYPES = [
  { id: 'resnet', name: 'ResNet50 (Pre-trained)', type: 'CNN Profunda' },
  { id: 'efficientnet', name: 'EfficientNet-B0', type: 'Optimizado' },
  { id: 'vit', name: 'Vision Transformer (ViT)', type: 'Attention-based' },
  { id: 'densenet', name: 'DenseNet121', type: 'Alta Precisión' },
];

export default function App() {
  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(AVAILABLE_DATASETS[0].id);
  const [modelType, setModelType] = useState('resnet');
  const [epochs, setEpochs] = useState(25);
  const [batchSize, setBatchSize] = useState(32);
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [validationImages, setValidationImages] = useState([]);

  // Referencias
  const progressInterval = useRef(null);

  // Función para simular entrenamiento de Visión
  const startTraining = () => {
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setValidationImages([]);
    
    let currentEpoch = 0;
    const totalEpochs = epochs; 
    
    // Generar imágenes de validación simuladas (Grid final)
    const mockImages = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      label: i % 2 === 0 ? 'Normal' : 'Patología',
      pred: Math.random() > 0.1 ? (i % 2 === 0 ? 'Normal' : 'Patología') : (i % 2 === 0 ? 'Patología' : 'Normal'), // 10% error rate
      conf: (0.85 + Math.random() * 0.14).toFixed(2)
    }));
    
    progressInterval.current = setInterval(() => {
      currentEpoch += 1;
      const progressPercent = (currentEpoch / totalEpochs) * 100;
      
      // Simular Accuracy y Loss (Tipicas curvas de CNN)
      const accuracy = 0.6 + (0.35 * (1 - Math.exp(-0.15 * currentEpoch))) + (Math.random() * 0.02);
      const valAccuracy = accuracy - 0.04 + (Math.random() * 0.03);
      const loss = 2.0 * Math.exp(-0.2 * currentEpoch) + 0.2;

      const newLog = {
        epoch: currentEpoch,
        acc: accuracy.toFixed(3),
        val_acc: valAccuracy.toFixed(3),
        loss: loss.toFixed(3)
      };

      setTrainingLogs(prev => [...prev, newLog]);
      setProgress(progressPercent);

      if (progressPercent < 15) setCurrentStep('Aumentando datos (rotación, zoom) y normalizando...');
      else if (progressPercent < 85) setCurrentStep(`Entrenando capas convolucionales (Epoch ${currentEpoch}/${totalEpochs})...`);
      else setCurrentStep('Evaluando en conjunto de validación...');

      if (currentEpoch >= totalEpochs) {
        clearInterval(progressInterval.current);
        finishTraining(mockImages);
      }
    }, 250); // Velocidad media
  };

  const finishTraining = (images) => {
    setStatus('completed');
    setCurrentStep('Modelo de visión entrenado.');
    setValidationImages(images);
    
    setFinalMetrics({
      auroc: '0.945',
      sensitivity: '0.91', // Recall (crucial en medicina)
      specificity: '0.96',
      f1: '0.93'
    });
  };

  useEffect(() => {
    return () => clearInterval(progressInterval.current);
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header Específico para Visión Computacional */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Eye className="text-teal" size={28} style={{ color: '#0d9488' }} />
              Detección de Patologías (Visión)
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento de redes convolucionales para diagnóstico asistido por imágenes médicas.</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Config. Augmentation</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#0d9488' : '#cbd5e1' }}
            >
              <Save size={16} />
              Exportar Modelo .h5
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
                  <Database style={{ color: '#0d9488' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Banco de Imágenes</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Dataset DICOM/JPG</label>
                  <div className="d-flex flex-column gap-2">
                    {AVAILABLE_DATASETS.map((ds) => (
                      <div 
                        key={ds.id}
                        onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                        className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                          selectedDataset === ds.id 
                            ? 'bg-teal bg-opacity-10' 
                            : 'border-light bg-white'
                        } ${status !== 'idle' ? 'opacity-50 pe-none' : ''}`}
                        style={{ 
                          borderColor: selectedDataset === ds.id ? '#0d9488' : '#dee2e6',
                          cursor: status === 'idle' ? 'pointer' : 'default',
                          backgroundColor: selectedDataset === ds.id ? '#f0fdfa' : '#fff'
                        }}
                      >
                        <div className="d-flex align-items-center gap-3 overflow-hidden">
                          <ImageIcon size={18} style={{ color: selectedDataset === ds.id ? '#0d9488' : '#94a3b8' }} />
                          <div className="text-truncate">
                            <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>
                              {ds.name}
                            </p>
                            <small className="text-muted">{ds.rows.toLocaleString()} imgs • {ds.type}</small>
                          </div>
                        </div>
                        {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#0d9488' }} />}
                      </div>
                    ))}
                  </div>
                </div>
              
              </Card>

              {/* Model Configuration */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Aperture style={{ color: '#0d9488' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Red Neuronal (CNN)</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Arquitectura</label>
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
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Epochs</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={epochs}
                        onChange={(e) => setEpochs(Number(e.target.value))}
                        disabled={status !== 'idle'}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Batch Size</label>
                      <select 
                        className="form-select"
                        value={batchSize}
                        onChange={(e) => setBatchSize(Number(e.target.value))}
                        disabled={status !== 'idle'}
                      >
                        <option value="16">16</option>
                        <option value="32">32</option>
                        <option value="64">64</option>
                        <option value="128">128</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-check form-switch mt-1">
                    <input className="form-check-input" type="checkbox" id="flexSwitchCheckChecked" defaultChecked disabled={status !== 'idle'} />
                    <label className="form-check-label small text-muted" htmlFor="flexSwitchCheckChecked">Transfer Learning (Freeze base layers)</label>
                  </div>

                  <button 
                    onClick={startTraining}
                    disabled={status === 'training'}
                    className={`btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0`}
                    style={{ 
                      backgroundColor: status === 'training' ? '#cbd5e1' : '#0d9488',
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
            
              {/* Status & Progress (Curves) */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#0d9488' }}></div>
                 )}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Curvas de Aprendizaje</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Listo</Badge> Seleccione dataset e inicie.</>}
                       {status === 'training' && <><Badge type="teal">Procesando GPU</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Finalizado</Badge> Modelo convergido.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#0d9488' }}>
                        {trainingLogs.length > 0 ? (trainingLogs[trainingLogs.length - 1].acc * 100).toFixed(1) + '%' : '0.0%'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Accuracy (Train)</div>
                   </div>
                 </div>

                 {/* Chart Area */}
                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '260px' }}>
                   {trainingLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <Activity size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Visualización en tiempo real de Accuracy y Loss</p>
                     </div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trainingLogs}>
                         <defs>
                           <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0d9488" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="epoch" hide />
                         <YAxis domain={[0, 1]} hide />
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#6c757d' }}
                            formatter={(value, name) => [value, name === 'acc' ? 'Accuracy' : 'Loss']}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="acc" 
                            name="acc"
                            stroke="#0d9488" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorAcc)" 
                            isAnimationActive={false}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="loss" 
                            name="loss"
                            stroke="#ef4444" 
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
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: '#0d9488' }}></div> Accuracy</div>
                    <div className="d-flex align-items-center gap-2"><div className="rounded-circle bg-danger" style={{ width: '10px', height: '10px' }}></div> Loss (Error)</div>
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
                        Métricas Diagnósticas
                      </h5>
                      <div className="d-flex flex-column gap-3">
                         <div className="p-3 bg-light rounded border border-start border-4 border-primary">
                            <div className="h2 fw-bold text-dark mb-0">{finalMetrics.auroc}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>AUROC (Area Bajo Curva)</div>
                         </div>
                         
                         <div className="row g-2">
                             <div className="col-6">
                                <div className="p-2 bg-light rounded border text-center">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.sensitivity}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.65rem' }}>Sensibilidad</div>
                                </div>
                             </div>
                             <div className="col-6">
                                <div className="p-2 bg-light rounded border text-center">
                                    <div className="h5 fw-bold text-dark mb-0">{finalMetrics.specificity}</div>
                                    <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.65rem' }}>Especificidad</div>
                                </div>
                             </div>
                         </div>

                         <div className="alert alert-light border mb-0 py-2 d-flex align-items-center gap-2 small text-muted">
                            <AlertCircle size={14} />
                            <span>Alta sensibilidad priorizada.</span>
                         </div>
                      </div>
                    </Card>
                  </div>

                  {/* Validation Grid (Visual Feedback) */}
                  <div className="col-md-7">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                        <Scan size={18} className="text-secondary" />
                        Validación Visual (Muestras)
                      </h5>
                      <div className="row g-2">
                        {validationImages.map((img) => (
                            <div key={img.id} className="col-4">
                                <div className="position-relative bg-dark rounded overflow-hidden ratio ratio-1x1 border">
                                    {/* Mock Image Placeholder */}
                                    <div className="d-flex flex-column align-items-center justify-content-center text-white-50 h-100 bg-secondary bg-opacity-25">
                                        <Scan size={24} className="opacity-50" />
                                    </div>
                                    
                                    {/* Overlay Result */}
                                    <div className="position-absolute bottom-0 start-0 end-0 p-1 bg-black bg-opacity-75">
                                        <div className="d-flex justify-content-between align-items-center" style={{fontSize: '0.65rem'}}>
                                            <span className={`fw-bold ${img.pred === img.label ? 'text-success' : 'text-danger'}`}>
                                                {img.pred}
                                            </span>
                                            <span className="text-white small">{img.conf}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                      </div>
                      <p className="text-center text-muted small mt-3 mb-0">Muestras aleatorias del set de testeo.</p>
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
        .bg-teal { background-color: #0d9488 !important; }
        .text-teal { color: #0d9488 !important; }
      `}</style>
    </div>
  );
}