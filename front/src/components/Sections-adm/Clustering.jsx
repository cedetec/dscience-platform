import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Save, 
  Upload, 
  Settings, 
  Activity, 
  Database, 
  PieChart, // Icono para clustering
  CheckCircle,
  Network, // Icono principal para clustering
  RefreshCw,
  FileText,
  Users, // Icono para grupos de pacientes
  Layers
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
  Scatter,
  ZAxis,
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
    purple: "bg-purple text-white" // Custom badge
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'purple' ? { backgroundColor: '#7c3aed' } : {}}>
      {children}
    </span>
  );
};

// --- Datos Simulados para Clustering ---

const AVAILABLE_DATASETS = [
  { id: 'seg_pacientes', name: 'pacientes_cronicos_segmentacion.csv', rows: 12500, size: '3.2 MB', type: 'Tabular' },
  { id: 'comorb', name: 'perfiles_comorbilidad.csv', rows: 8900, size: '1.8 MB', type: 'Tabular' },
  { id: 'genetics', name: 'marcadores_geneticos_raw.csv', rows: 2500, size: '5.5 MB', type: 'High-Dim' },
];

const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'hierarchical', name: 'Agglomerative Clustering', type: 'Jerárquico' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

export default function App() {
  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(AVAILABLE_DATASETS[0].id);
  const [modelType, setModelType] = useState('kmeans');
  const [clustersK, setClustersK] = useState(4); // Parametro K
  const [maxIter, setMaxIter] = useState(100);
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [clusterData, setClusterData] = useState([]);

  // Referencias
  const progressInterval = useRef(null);

  // Función para simular entrenamiento Clustering
  const startTraining = () => {
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setClusterData([]);
    
    let currentIter = 0;
    const totalIter = 20; // Simulamos iteraciones de convergencia
    
    // Generar datos simulados para scatter plot (PCA visualización)
    // Creamos 3 o 4 grupos distintos
    const clusters = [];
    const colors = ['#7c3aed', '#db2777', '#059669', '#d97706']; // Violeta, Rosa, Verde, Ambar
    
    for (let i = 0; i < clustersK; i++) {
        const centerX = Math.random() * 80 + 10;
        const centerY = Math.random() * 80 + 10;
        for (let j = 0; j < 20; j++) {
            clusters.push({
                x: centerX + (Math.random() * 15 - 7.5),
                y: centerY + (Math.random() * 15 - 7.5),
                cluster: `Grupo ${i + 1}`,
                fill: colors[i % colors.length]
            });
        }
    }
    
    progressInterval.current = setInterval(() => {
      currentIter += 1;
      const progressPercent = (currentIter / totalIter) * 100;
      
      // Simular Inertia bajando (codo)
      const inertia = 5000 * Math.exp(-0.2 * currentIter) + 200 + (Math.random() * 50);
      // Silhouette score subiendo ligeramente o estabilizandose
      const silhouette = 0.4 + (0.3 * (1 - Math.exp(-0.1 * currentIter)));
      
      const newLog = {
        iter: currentIter,
        inertia: inertia.toFixed(1),
        silhouette: silhouette.toFixed(3)
      };

      setTrainingLogs(prev => [...prev, newLog]);
      setProgress(progressPercent);

      if (progressPercent < 30) setCurrentStep('Inicializando centroides (K-Means++)...');
      else if (progressPercent < 80) setCurrentStep(`Optimizando distancia intra-cluster (Iter ${currentIter})...`);
      else setCurrentStep('Calculando Silhouette Score y asignando etiquetas...');

      if (currentIter >= totalIter) {
        clearInterval(progressInterval.current);
        finishTraining(clusters);
      }
    }, 200);
  };

  const finishTraining = (clusters) => {
    setStatus('completed');
    setCurrentStep('Segmentación finalizada.');
    setClusterData(clusters);
    
    setFinalMetrics({
      silhouette: '0.68',
      davies_bouldin: '0.55',
      inertia: '425.8',
      num_clusters: clustersK
    });
  };

  useEffect(() => {
    return () => clearInterval(progressInterval.current);
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header Específico para Clustering */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Network className="text-purple" size={28} style={{ color: '#7c3aed' }} />
              Segmentación de Pacientes (Clustering)
            </h1>
            <p className="text-muted mt-1 mb-0">Detección de patrones y agrupación de perfiles clínicos mediante aprendizaje no supervisado.</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Config. Avanzada</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#7c3aed' : '#cbd5e1' }}
            >
              <Save size={16} />
              Guardar Segmentos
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
                  <Database style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Datos de Origen</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Dataset de Pacientes</label>
                  <div className="d-flex flex-column gap-2">
                    {AVAILABLE_DATASETS.map((ds) => (
                      <div 
                        key={ds.id}
                        onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                        className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                          selectedDataset === ds.id 
                            ? 'bg-purple bg-opacity-10' 
                            : 'border-light bg-white'
                        } ${status !== 'idle' ? 'opacity-50 pe-none' : ''}`}
                        style={{ 
                          borderColor: selectedDataset === ds.id ? '#7c3aed' : '#dee2e6',
                          cursor: status === 'idle' ? 'pointer' : 'default',
                          backgroundColor: selectedDataset === ds.id ? '#f5f3ff' : '#fff'
                        }}
                      >
                        <div className="d-flex align-items-center gap-3 overflow-hidden">
                          <Users size={18} style={{ color: selectedDataset === ds.id ? '#7c3aed' : '#94a3b8' }} />
                          <div className="text-truncate">
                            <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>
                              {ds.name}
                            </p>
                            <small className="text-muted">{ds.rows.toLocaleString()} filas • {ds.type}</small>
                          </div>
                        </div>
                        {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#7c3aed' }} />}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Model Configuration */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración del Modelo</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo de Clustering</label>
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
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Clusters (K)</label>
                      <input 
                        type="number" 
                        className="form-control"
                        min="2" max="15"
                        value={clustersK}
                        onChange={(e) => setClustersK(Number(e.target.value))}
                        disabled={status !== 'idle' || modelType === 'dbscan'} // DBSCAN no usa K
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Max Iteraciones</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={maxIter}
                        onChange={(e) => setMaxIter(Number(e.target.value))}
                        disabled={status !== 'idle'}
                      />
                    </div>
                  </div>

                   {/* PCA Info Hint */}
                   <div className="p-2 bg-light rounded border mt-2">
                     <small className="text-muted d-flex gap-2 align-items-start">
                        <Layers size={14} className="mt-1 flex-shrink-0" />
                        El sistema aplicará PCA automáticamente para visualización 2D.
                     </small>
                   </div>

                  <button 
                    onClick={startTraining}
                    disabled={status === 'training'}
                    className={`btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0`}
                    style={{ 
                      backgroundColor: status === 'training' ? '#cbd5e1' : '#7c3aed',
                      cursor: status === 'training' ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {status === 'training' ? (
                      <>
                        <RefreshCw className="spin-animation" size={20} /> Procesando...
                      </>
                    ) : (
                      <>
                        <Play size={20} /> Ejecutar Clustering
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
            
              {/* Status & Progress (Con Inertia Curve) */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#7c3aed' }}></div>
                 )}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Convergencia del Modelo</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Listo</Badge> Configure parámetros e inicie.</>}
                       {status === 'training' && <><Badge type="purple">Procesando</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Finalizado</Badge> Clusters definidos.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#7c3aed' }}>
                        {trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].inertia : '0.0'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Inertia (Distancia Intra-cluster)</div>
                   </div>
                 </div>

                 {/* Chart Area - Inertia Curve */}
                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '250px' }}>
                   {trainingLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <PieChart size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Ejecute el modelo para ver la curva de optimización</p>
                     </div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trainingLogs}>
                         <defs>
                           <linearGradient id="colorInertia" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="iter" hide />
                         <YAxis domain={['auto', 'auto']} hide />
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#6c757d' }}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="inertia" 
                            name="Inertia"
                            stroke="#7c3aed" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorInertia)" 
                            isAnimationActive={false}
                          />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>
              </Card>

              {/* Results Section */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  
                  {/* Metrics Card */}
                  <div className="col-md-4">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" />
                        Métricas de Calidad
                      </h5>
                      <div className="d-flex flex-column gap-3">
                         <div className="p-3 bg-light rounded border">
                            <div className="h2 fw-bold text-dark mb-0" style={{ color: '#7c3aed' }}>{finalMetrics.silhouette}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Silhouette Score</div>
                            <small className="text-success d-block mt-1" style={{fontSize: '0.75rem'}}>+ Buena separación</small>
                         </div>
                         
                         <div className="p-3 bg-light rounded border">
                            <div className="h4 fw-bold text-dark mb-0">{finalMetrics.davies_bouldin}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Davies-Bouldin Index</div>
                         </div>

                         <div className="p-3 bg-light rounded border">
                            <div className="h4 fw-bold text-dark mb-0">{finalMetrics.num_clusters}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Grupos Encontrados</div>
                         </div>
                      </div>
                    </Card>
                  </div>

                  {/* Cluster Visualization (Scatter) */}
                  <div className="col-md-8">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <Layers size={18} className="text-secondary" />
                        Visualización de Grupos (PCA 2D)
                      </h5>
                      <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" dataKey="x" name="PCA 1" hide />
                            <YAxis type="number" dataKey="y" name="PCA 2" hide />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                return (
                                    <div className="bg-white p-2 border shadow-sm rounded" style={{fontSize: '0.8rem'}}>
                                    <p className="mb-0 fw-bold">{payload[0].payload.cluster}</p>
                                    <p className="mb-0 text-muted">Coord: [{payload[0].value.toFixed(1)}, {payload[1].value.toFixed(1)}]</p>
                                    </div>
                                );
                                }
                                return null;
                            }} />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Scatter name="Pacientes" data={clusterData} fill="#8884d8">
                                {clusterData.map((entry, index) => (
                                    <cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Scatter>
                          </ScatterChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-center text-muted small mt-2 mb-0">Cada punto representa un paciente. Los colores indican el segmento asignado.</p>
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
        /* Custom Colors */
        .bg-purple { background-color: #7c3aed !important; }
        .text-purple { color: #7c3aed !important; }
      `}</style>
    </div>
  );
}