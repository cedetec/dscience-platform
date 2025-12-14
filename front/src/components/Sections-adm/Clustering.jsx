import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, Save, Settings, Database, PieChart, CheckCircle,
  Network, RefreshCw, Users, Layers
} from 'lucide-react';
import { 
  AreaChart, Area, ScatterChart, Scatter, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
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
    primary: "bg-primary",
    warning: "bg-warning text-dark",
    purple: "bg-purple text-white"
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'purple' ? { backgroundColor: '#7c3aed' } : {}}>
      {children}
    </span>
  );
};

// --- CONSTANTES DEL MODELO ---
const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'hierarchical', name: 'Agglomerative Clustering', type: 'Jerárquico' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

export default function App() {
  // 1. ESTADO DE DATASETS (En lugar de la constante)
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(""); // Inicial vacío
  const [modelType, setModelType] = useState('kmeans');
  const [clustersK, setClustersK] = useState(4); 
  const [maxIter, setMaxIter] = useState(100);
  
  // Estado de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [clusterData, setClusterData] = useState([]);

  const progressInterval = useRef(null);

  // 2. CARGAR Y FILTRAR DATASETS AL INICIO
  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {
        const docs = await getDocumentosProce();
        
        // A. FILTRADO: Solo traemos los que sean de tipo 'clustering'
        const clusteringDocs = docs.filter(doc => doc.task_type === 'clustering');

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

  // --- LÓGICA DE SIMULACIÓN DE ENTRENAMIENTO (Mantenida igual) ---
  const startTraining = () => {
    setStatus('training');
    setProgress(0);
    setTrainingLogs([]);
    setFinalMetrics(null);
    setClusterData([]);
    
    let currentIter = 0;
    const totalIter = 20; 
    
    // Generación de clusters visuales
    const clusters = [];
    const colors = ['#7c3aed', '#db2777', '#059669', '#d97706'];
    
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
      const inertia = 5000 * Math.exp(-0.2 * currentIter) + 200 + (Math.random() * 50);
      const silhouette = 0.4 + (0.3 * (1 - Math.exp(-0.1 * currentIter)));
      
      setTrainingLogs(prev => [...prev, {
        iter: currentIter,
        inertia: inertia.toFixed(1),
        silhouette: silhouette.toFixed(3)
      }]);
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
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Network className="text-purple" size={28} style={{ color: '#7c3aed' }} />
              Segmentación de Pacientes (Clustering)
            </h1>
            <p className="text-muted mt-1 mb-0">Detección de patrones y agrupación de perfiles clínicos.</p>
          </div>
          <div className="d-flex gap-2">
            <button disabled={status !== 'completed'} className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`} style={{ backgroundColor: status === 'completed' ? '#7c3aed' : '#cbd5e1' }}>
              <Save size={16} /> Guardar Segmentos
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              {/* 3. LISTA DE DATASETS DINÁMICA */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Datos de Origen</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Dataset de Pacientes</label>
                  
                  {loadingData ? (
                      <div className="text-center py-4 text-muted">
                          <RefreshCw className="spin-animation mb-2" />
                          <p className="small mb-0">Cargando datasets...</p>
                      </div>
                  ) : datasets.length === 0 ? (
                      <div className="alert alert-warning small">
                          No hay datasets de <b>clustering</b> disponibles. Procesa un documento primero.
                      </div>
                  ) : (
                      <div className="d-flex flex-column gap-2">
                        {datasets.map((ds) => {
                          const isSelected = selectedDataset === ds.id;
                          
                          return (
                            <div 
                              key={ds.id}
                              onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                              // Agregamos 'shadow-sm' para darle profundidad y 'transition-all' para suavidad
                              className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer transition-all ${
                                status !== 'idle' ? 'opacity-50 pe-none' : ''
                              }`}
                              style={{ 
                                // Lógica principal: Fondo morado sólido si es seleccionado, blanco si no
                                backgroundColor: isSelected ? '#7c3aed' : '#fff', 
                                borderColor: isSelected ? '#7c3aed' : '#dee2e6',
                                // El color del texto base cambia a blanco
                                color: isSelected ? '#fff' : '#212529',
                                boxShadow: isSelected ? '0 4px 6px -1px rgba(124, 58, 237, 0.4)' : 'none'
                              }}
                            >
                              <div className="d-flex align-items-center gap-3 overflow-hidden">
                                {/* El icono cambia a blanco puro si está seleccionado */}
                                <Users size={18} style={{ color: isSelected ? '#fff' : '#94a3b8' }} />
                                
                                <div className="text-truncate">
                                  <p className="mb-0 fw-medium text-truncate" style={{ fontSize: '0.9rem' }}>
                                    {ds.name}
                                  </p>
                                  {/* El subtexto usa opacidad para verse bien sobre el morado o sobre el blanco */}
                                  <small style={{ opacity: isSelected ? 0.9 : 0.6 }}>
                                    {ds.size} • {ds.type}
                                  </small>
                                </div>
                              </div>
                              
                              {/* El check también debe ser blanco para resaltar sobre el fondo morado */}
                              {isSelected && <CheckCircle size={16} color="#fff" />}
                            </div>
                          );
                        })}
                      </div>
                  )}
                </div>
              </Card>

              {/* ... (El resto del componente Model Configuration sigue igual) ... */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración del Modelo</h5>
                </div>
                 {/* ... Inputs de K, Iteraciones y Botón Play ... */}
                 <div className="d-flex flex-column gap-3">
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status !== 'idle'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
                    </select>
                    
                    {/* Inputs K y MaxIter */}
                    <div className="row g-3">
                        <div className="col-6">
                            <label className="form-label small fw-bold text-muted">Clusters (K)</label>
                            <input type="number" className="form-control" value={clustersK} onChange={e => setClustersK(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                        <div className="col-6">
                            <label className="form-label small fw-bold text-muted">Max Iter</label>
                            <input type="number" className="form-control" value={maxIter} onChange={e => setMaxIter(e.target.value)} disabled={status !== 'idle'} />
                        </div>
                    </div>

                    <button 
                        onClick={startTraining}
                        disabled={status === 'training' || !selectedDataset}
                        className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0"
                        style={{ backgroundColor: status === 'training' ? '#cbd5e1' : '#7c3aed' }}
                    >
                        {status === 'training' ? <><RefreshCw className="spin-animation" size={20}/> Procesando...</> : <><Play size={20}/> Ejecutar Clustering</>}
                    </button>
                 </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA (Gráficos) - Se mantiene igual que tu código original */}
          <div className="col-lg-8">
             {/* ... (Tu código de gráficas Inertia y ScatterChart va aquí sin cambios) ... */}
             <Card className="position-relative overflow-hidden mb-4">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#7c3aed' }}></div>
                 )}
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Convergencia</h4>
                      {/* ... Badges de estado ... */}
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#7c3aed' }}>
                        {trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].inertia : '0.0'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Inertia</div>
                   </div>
                 </div>
                 {/* ... Gráfico de Area (Inertia) ... */}
                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '250px' }}>
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trainingLogs}>
                         <defs>
                           <linearGradient id="colorInertia" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <Area type="monotone" dataKey="inertia" stroke="#7c3aed" fill="url(#colorInertia)" />
                       </AreaChart>
                     </ResponsiveContainer>
                 </div>
              </Card>
              
              {/* Resultados Finales */}
              {status === 'completed' && finalMetrics && (
                  <div className="row g-4">
                      {/* ... Tarjetas de Métricas y ScatterChart ... */}
                      <div className="col-12">
                         <Card>
                            {/* ... ScatterChart ... */}
                            <ResponsiveContainer width="100%" height={300}>
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid />
                                    <Scatter name="Pacientes" data={clusterData} fill="#8884d8">
                                        {clusterData.map((entry, index) => <cell key={`cell-${index}`} fill={entry.fill} />)}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                         </Card>
                      </div>
                  </div>
              )}
          </div>

        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .bg-purple { background-color: #7c3aed !important; }
        .text-purple { color: #7c3aed !important; }
      `}</style>
    </div>
  );
}