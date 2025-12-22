import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Save, Settings, Database, 
  Network, RefreshCw, Users, CheckCircle
} from 'lucide-react';
import { 
  AreaChart, Area, ScatterChart, Scatter, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";
// Nota: Es buena práctica llamar a esto CLUSTERING_API para no confundir
const CLUSTERING_API = process.env.CLUSTERING_API_URL || "http://localhost:8007/api/cluster-stream";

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
const CLUSTER_COLORS = ['#7c3aed', '#db2777', '#059669', '#d97706', '#2563eb', '#dc2626'];

// --- CONSTANTES DEL MODELO ---
const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'hierarchical', name: 'Agglomerative Clustering', type: 'Jerárquico' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

export default function App() {
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Configuración
  const [selectedDataset, setSelectedDataset] = useState(""); 
  const [modelType, setModelType] = useState('kmeans');
  const [clustersK, setClustersK] = useState(4); 
  const [maxIter, setMaxIter] = useState(100);
  
  // Estado Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState('');
  
  // Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [clusterData, setClusterData] = useState([]);

  const progressInterval = useRef(null);

  // 2. CARGAR Y FILTRAR DATASETS
  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {
        const docs = await getDocumentosProce();
        
        // Robustez: Aceptamos 'clustering' O 'unsupervised' (tu caso en Mongo)
        const clusteringDocs = docs.filter(doc => 
            doc.task_type === 'clustering' || doc.type === 'unsupervised'
        );

        const formatted = clusteringDocs.map(doc => ({
          // CRÍTICO: mongo_ref es el ID real en la colección processed_data
          id: doc.mongo_ref || doc._id || doc.id,
          name: doc.nombre_configuracion || "Sin nombre",
          fileName: doc.config_name,
          size: formatBytes(doc.size),
          type: 'Vectorizado'
        }));

        setDatasets(formatted);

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

  // --- START CLUSTERING ---
  const startClustering = async () => {
      if (!selectedDataset) return;
      
      setStatus('training');
      setProgress(0);
      setTrainingLogs([]);
      setFinalMetrics(null);
      setCurrentStep('Iniciando conexión con motor de IA...');

      try {
        // PAYLOAD CORRECTO
        const payload = {
          datasetId: selectedDataset, // <--- Correcto
          algorithm: modelType,
          clustersK: parseInt(clustersK),
          maxIter: parseInt(maxIter)
        };
        
        const response = await fetch(CLUSTERING_API, { 
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Error en servicio de clustering");

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let loop = true;

        while (loop) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const jsonStr = line.replace("data: ", "").trim();
              if (!jsonStr) continue;

              try {
                const data = JSON.parse(jsonStr);

                if (data.status === "training") {
                  setTrainingLogs(prev => [...prev, {
                    iter: data.iter,
                    inertia: data.inertia
                  }]);
                  setProgress((old) => Math.min(old + 5, 95));
                  if(data.message) setCurrentStep(data.message);

                } else if (data.status === "completed") {
                  setFinalMetrics(data.metrics);
                  setClusterData(data.scatter_data);
                  setStatus('completed');
                  setProgress(100);
                  loop = false;
                } else if (data.status === "error") {
                  console.error(data.message);
                  setCurrentStep(`Error: ${data.message}`);
                  loop = false;
                }
              } catch (e) { console.error(e); }
            }
          }
        }
      } catch (error) {
        console.error(error);
        setCurrentStep(`Error: ${error.message}`);
        setStatus('idle');
      }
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
                          No hay datasets disponibles.
                      </div>
                  ) : (
                      <div className="d-flex flex-column gap-2">
                        {datasets.map((ds) => {
                          const isSelected = selectedDataset === ds.id;
                          return (
                            <div 
                              key={ds.id}
                              onClick={() => status === 'idle' && setSelectedDataset(ds.id)}
                              className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer transition-all ${
                                status !== 'idle' ? 'opacity-50 pe-none' : ''
                              }`}
                              style={{ 
                                backgroundColor: isSelected ? '#7c3aed' : '#fff', 
                                borderColor: isSelected ? '#7c3aed' : '#dee2e6',
                                color: isSelected ? '#fff' : '#212529',
                                boxShadow: isSelected ? '0 4px 6px -1px rgba(124, 58, 237, 0.4)' : 'none'
                              }}
                            >
                              <div className="d-flex align-items-center gap-3 overflow-hidden">
                                <Users size={18} style={{ color: isSelected ? '#fff' : '#94a3b8' }} />
                                <div className="text-truncate">
                                  <p className="mb-0 fw-medium text-truncate" style={{ fontSize: '0.9rem' }}>
                                    {ds.name}
                                  </p>
                                  <small style={{ opacity: isSelected ? 0.9 : 0.6 }}>
                                    {ds.size} • {ds.type}
                                  </small>
                                </div>
                              </div>
                              {isSelected && <CheckCircle size={16} color="#fff" />}
                            </div>
                          );
                        })}
                      </div>
                  )}
                </div>
              </Card>

              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración del Modelo</h5>
                </div>
                 <div className="d-flex flex-column gap-3">
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status !== 'idle'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
                    </select>
                    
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
                        onClick={startClustering}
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

          <div className="col-lg-8">
             {/* CONVERGENCIA CHART */}
             <Card className="position-relative overflow-hidden mb-4">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#7c3aed' }}></div>
                 )}
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div><h4 className="fw-bold mb-1">Convergencia</h4></div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#7c3aed' }}>
                        {trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].inertia : '0.0'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Inertia</div>
                   </div>
                 </div>
                 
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
                         <XAxis dataKey="iter" hide />
                         <YAxis domain={['auto', 'auto']} hide />
                         <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                         <Area type="monotone" dataKey="inertia" stroke="#7c3aed" fill="url(#colorInertia)" strokeWidth={2} isAnimationActive={false} />
                       </AreaChart>
                     </ResponsiveContainer>
                 </div>
              </Card>
              
              {/* RESULTADO FINAL (Corregido para mostrar ScatterChart) */}
              {status === 'completed' && finalMetrics && (
                  <div className="row g-4">
                      <div className="col-12">
                         <Card>
                            <h5 className="mb-4 fw-bold">Resultados de Agrupamiento (PCA)</h5>
                            <ResponsiveContainer width="100%" height={300}>
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" dataKey="x" name="PC1" unit="" fontSize={10} tickLine={false} axisLine={false} />
                                    <YAxis type="number" dataKey="y" name="PC2" unit="" fontSize={10} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                    <Scatter name="Pacientes" data={clusterData}>
                                        {clusterData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={CLUSTER_COLORS[entry.cluster % CLUSTER_COLORS.length]} />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                            <div className="d-flex justify-content-center gap-3 mt-3 flex-wrap">
                                {finalMetrics && Array.from({ length: finalMetrics.n_clusters }).map((_, i) => (
                                    <div key={i} className="d-flex align-items-center gap-1 small text-muted">
                                        <div className="rounded-circle" style={{ width: 8, height: 8, backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}></div>
                                        Cluster {i}
                                    </div>
                                ))}
                            </div>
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