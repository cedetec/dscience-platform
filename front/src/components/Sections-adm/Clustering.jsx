import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Save, Settings, Database, 
  Network, RefreshCw, Users, CheckCircle, Activity, FileJson, FileCog, Info, Tag
} from 'lucide-react';
import { 
  AreaChart, Area, ScatterChart, Scatter, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

// --- IMPORTS DE SERVICIOS ---
import { runClusteringStream } from '../../services/ModelosService'; // Servicio de IA
import { getDocumentosProcesados } from '../../services/datasetService'; // Servicio de Datos

// --- HELPER LOCAL (Formato visual) ---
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

// Colores para los clusters
const CLUSTER_COLORS = ['#7c3aed', '#db2777', '#059669', '#d97706', '#2563eb', '#dc2626', '#6366f1'];

const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'hierarchical', name: 'Agglomerative Clustering', type: 'Jerárquico' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

export default function ClusteringView() {
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // --- ESTADOS DE CONFIGURACIÓN ---
  const [selectedDataset, setSelectedDataset] = useState(""); 
  const [selectedDocSQLId, setSelectedDocSQLId] = useState(null); 
  const [modelType, setModelType] = useState('kmeans');
  
  // Parámetros Genéricos
  const [clustersK, setClustersK] = useState(3); 
  const [maxIter, setMaxIter] = useState(100);
  
  // Parámetros Específicos DBSCAN
  const [eps, setEps] = useState(0.5);
  const [minSamples, setMinSamples] = useState(5);
  
  // --- ESTADOS DE STREAMING Y ENTRENAMIENTO ---
  const [status, setStatus] = useState('idle'); // 'idle' | 'training' | 'completed'
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]); 
  const [currentStep, setCurrentStep] = useState('');
  
  // --- RESULTADOS FINALES ---
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [clusterData, setClusterData] = useState([]);
  
  // INTERPRETACIÓN
  const [clusterProfiles, setClusterProfiles] = useState({});
  const [clusterNames, setClusterNames] = useState({});
  const [labeledData, setLabeledData] = useState([]); 

  const progressInterval = useRef(null);

  // --- LÓGICA DE UI CONDICIONAL ---
  const isPredictive = ['kmeans', 'gmm'].includes(modelType);

  // 1. CARGA INICIAL DE DATASETS (Usando datasetService)
  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {
        // Llamada limpia al servicio
        const docs = await getDocumentosProcesados();
        
        const clusteringDocs = docs.filter(doc => 
            doc.task_type === 'clustering' || doc.type === 'unsupervised' || !doc.task_type
        );

        const formatted = clusteringDocs.map(doc => ({
          id: doc.mongo_ref || doc._id || doc.id,
          sqlId: doc.id,
          name: doc.nombre_configuracion || "Sin nombre",
          fileName: doc.config_name,
          size: formatBytes(doc.size), // Usamos el helper local
          type: 'Vectorizado'
        }));

        setDatasets(formatted);
        if (formatted.length > 0) {
            setSelectedDataset(formatted[0].id);
            setSelectedDocSQLId(formatted[0].sqlId);
        }

      } catch (error) {
        console.error("Error cargando datasets:", error);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const handleSelectDataset = (ds) => {
      setSelectedDataset(ds.id);
      setSelectedDocSQLId(ds.sqlId);
  };

  // 2. HANDLERS DE GUARDADO
  const handleSaveModel = () => {
      console.log("Etiquetas:", clusterNames);
      alert(`FUNCIONALIDAD FUTURA:\nGuardando modelo .joblib y mapeo de etiquetas:\n${JSON.stringify(clusterNames, null, 2)}`);
  };

  const handleSaveConfig = () => {
      console.log("Etiquetas:", clusterNames);
      alert(`FUNCIONALIDAD FUTURA:\nGuardando configuración JSON y mapeo de etiquetas:\n${JSON.stringify(clusterNames, null, 2)}`);
  };

  // --- NUEVA LÓGICA: OBTENER DATOS REALES (RAW) Y MEZCLAR CON CLUSTERS ---
  const fetchOriginalDataAndMerge = async (aiPreviewData) => {
    try {
        // Asumiendo que tu backend corre en localhost:3000 o está configurado el proxy en package.json
        // Si tienes una URL base definida en un archivo .env, úsala aquí.
        const response = await fetch(`http://localhost:3000/api/ingesta/documentos/${selectedDocSQLId}/preview`);
        
        if (!response.ok) throw new Error("No se pudo obtener el documento original");
        
        const originalRows = await response.json();

        // Mezclar: Tomamos la fila original (textos) y le pegamos el cluster_id de la IA
        const mergedData = originalRows.map((row, index) => {
            // Buscamos info del cluster por índice posicional
            const clusterInfo = aiPreviewData[index]; 
            return {
                cluster_id: clusterInfo ? clusterInfo.cluster_id : -1, 
                ...row // Esto sobreescribe los datos numéricos con los originales (ej: strings)
            };
        });

        setLabeledData(mergedData);

    } catch (error) {
        console.error("Error recuperando datos originales:", error);
        // Fallback: Si falla el endpoint, mostramos los datos numéricos que devolvió la IA
        setLabeledData(aiPreviewData); 
    }
  };

  // 3. FUNCIÓN PRINCIPAL DE STREAMING (Usando ModelosService)
  const startClustering = () => {
      if (!selectedDataset) return;
      
      setStatus('training');
      setProgress(0);
      setTrainingLogs([]); 
      setFinalMetrics(null);
      setClusterData([]);
      setClusterProfiles({}); 
      setClusterNames({});    
      setLabeledData([]);     
      setCurrentStep('Iniciando conexión con Microservicio...');

      // Configuración para el Backend
      const config = {
          datasetId: selectedDataset,
          documento_id_sql: selectedDocSQLId,
          config_name: `Clustering ${modelType.toUpperCase()}`,
          
          algorithm: modelType,
          clustersK: parseInt(clustersK),
          maxIter: parseInt(maxIter),
          eps: parseFloat(eps),
          minSamples: parseInt(minSamples)
      };

      // Llamada limpia al servicio de Streaming
      runClusteringStream(
          config,
          (data) => {
              // --- ON PROGRESS (Chunk recibido) ---
              if (data.status === "training") {
                  setTrainingLogs(prev => [...prev, {
                      iter: data.iter,
                      inertia: data.inertia
                  }]);
                  setProgress((old) => Math.min(old + 5, 98)); 
                  if(data.message) setCurrentStep(data.message);

              } else if (data.status === "completed") {
                  // Guardar resultados métricos y gráficos
                  setFinalMetrics(data.metrics);
                  setClusterData(data.scatter_data);
                  
                  if (data.cluster_profiles) setClusterProfiles(data.cluster_profiles);
                  
                  // --- AQUÍ ESTÁ EL CAMBIO CLAVE ---
                  // En lugar de setear directamente lo que viene de Python (numeros),
                  // llamamos a nuestra función de mezcla para buscar los textos reales.
                  if (data.labeled_data_preview) {
                      fetchOriginalDataAndMerge(data.labeled_data_preview);
                  }

                  setStatus('completed');
                  setProgress(100);
                  setCurrentStep(`Finalizado. ID Resultado: ${data.result_id}`);
              }
          },
          (error) => {
              // --- ON ERROR ---
              console.error("Error en streaming:", error);
              setCurrentStep(`Fallo: ${error.message}`);
              setStatus('idle');
              setProgress(0);
              alert("Error ejecutando el modelo: " + error.message);
          }
      );
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* ENCABEZADO */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Network className="text-purple" size={28} style={{ color: '#7c3aed' }} />
              Clustering en Tiempo Real
            </h1>
            <p className="text-muted mt-1 mb-0">Selecciona un dataset y observa cómo el algoritmo aprende.</p>
          </div>
          
          <div className="d-flex gap-2">
            {status === 'completed' && (
                <>
                    {isPredictive ? (
                        <button 
                            onClick={handleSaveModel}
                            className="btn btn-primary d-flex align-items-center gap-2"
                            style={{ backgroundColor: '#7c3aed', borderColor: '#7c3aed' }}
                        >
                            <FileCog size={16} /> 
                            Guardar Modelo + Etiquetas
                        </button>
                    ) : (
                        <button 
                            onClick={handleSaveConfig}
                            className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white"
                        >
                            <FileJson size={16} /> 
                            Guardar Config + Etiquetas
                        </button>
                    )}
                </>
            )}
            
            <button disabled={status !== 'completed'} className="btn btn-outline-secondary d-flex align-items-center gap-2">
              <Save size={16} /> Exportar Datos
            </button>
          </div>
        </div>

        {/* ALERTA INFO */}
        <div className="row mb-4">
            <div className="col-12">
                <div className={`alert ${isPredictive ? 'alert-info' : 'alert-warning'} d-flex align-items-center py-2 px-3 small m-0 border-0 shadow-sm`}>
                    <Info size={16} className="me-2" />
                    {isPredictive ? (
                        <span>
                            <strong>Modo Predictivo:</strong> Este algoritmo genera un modelo que puede guardarse junto con las etiquetas para clasificar nuevos pacientes automáticamente.
                        </span>
                    ) : (
                        <span>
                            <strong>Modo Exploratorio:</strong> Este algoritmo es descriptivo. Puedes guardar la configuración y las etiquetas para replicar el análisis en el futuro.
                        </span>
                    )}
                </div>
            </div>
        </div>

        <div className="row g-4">
          
          {/* --- COLUMNA IZQUIERDA: CONTROLES --- */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              
              {/* SELECTOR */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Datos</h5>
                </div>
                
                <div className="mb-3">
                  {loadingData ? (
                      <div className="text-center py-4 text-muted">
                          <RefreshCw className="spin-animation mb-2" />
                          <small>Buscando datasets...</small>
                      </div>
                  ) : datasets.length === 0 ? (
                      <div className="alert alert-warning small">No hay datos procesados.</div>
                  ) : (
                      <div className="d-flex flex-column gap-2" style={{maxHeight: '250px', overflowY: 'auto'}}>
                        {datasets.map((ds) => {
                          const isSelected = selectedDataset === ds.id;
                          return (
                            <div 
                              key={ds.id}
                              onClick={() => status === 'idle' && handleSelectDataset(ds)}
                              className={`p-2 rounded border d-flex align-items-center justify-content-between cursor-pointer ${status !== 'idle' ? 'opacity-50 pe-none' : ''}`}
                              style={{ 
                                backgroundColor: isSelected ? '#f3e8ff' : '#fff', 
                                borderColor: isSelected ? '#7c3aed' : '#dee2e6'
                              }}
                            >
                              <div className="d-flex align-items-center gap-2 text-truncate">
                                <Users size={16} style={{ color: isSelected ? '#7c3aed' : '#94a3b8' }} />
                                <div className="text-truncate">
                                  <div className="fw-bold text-dark text-truncate small">{ds.name}</div>
                                  <small className="text-muted" style={{fontSize: '0.7rem'}}>{ds.size}</small>
                                </div>
                              </div>
                              {isSelected && <CheckCircle size={16} color="#7c3aed" />}
                            </div>
                          );
                        })}
                      </div>
                  )}
                </div>
              </Card>

              {/* CONFIGURACIÓN */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración</h5>
                </div>
                 <div className="d-flex flex-column gap-3">
                    
                    <div>
                        <label className="form-label small fw-bold text-muted">Algoritmo</label>
                        <select 
                          value={modelType}
                          onChange={(e) => setModelType(e.target.value)}
                          disabled={status !== 'idle'}
                          className="form-select"
                        >
                          {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                    
                    {modelType === 'dbscan' ? (
                       <div className="row g-2">
                          <div className="col-6">
                              <label className="form-label small fw-bold text-muted">Epsilon</label>
                              <input type="number" step="0.1" className="form-control" 
                                value={eps} onChange={e => setEps(e.target.value)} disabled={status !== 'idle'} />
                          </div>
                          <div className="col-6">
                              <label className="form-label small fw-bold text-muted">Min Samples</label>
                              <input type="number" className="form-control" 
                                value={minSamples} onChange={e => setMinSamples(e.target.value)} disabled={status !== 'idle'} />
                          </div>
                          <div className="col-12"><small className="text-muted fst-italic" style={{fontSize: '0.75rem'}}>* Si todo sale negro, aumenta Epsilon.</small></div>
                       </div>
                    ) : (
                       <div className="row g-2">
                          <div className="col-6">
                              <label className="form-label small fw-bold text-muted">Clusters (K)</label>
                              <input type="number" className="form-control" 
                                value={clustersK} onChange={e => setClustersK(e.target.value)} disabled={status !== 'idle'} />
                          </div>
                          {modelType !== 'hierarchical' && (
                            <div className="col-6">
                                <label className="form-label small fw-bold text-muted">Max Iter</label>
                                <input type="number" className="form-control" 
                                  value={maxIter} onChange={e => setMaxIter(e.target.value)} disabled={status !== 'idle'} />
                            </div>
                          )}
                       </div>
                    )}

                    <button 
                        onClick={startClustering}
                        disabled={status === 'training' || !selectedDataset}
                        className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0"
                        style={{ backgroundColor: status === 'training' ? '#cbd5e1' : '#7c3aed' }}
                    >
                        {status === 'training' ? <><RefreshCw className="spin-animation" size={20}/> Entrenando...</> : <><Play size={20}/> Ejecutar</>}
                    </button>
                    
                    {currentStep && status === 'training' && (
                        <small className="text-center text-muted animate-pulse d-block">
                            {currentStep}
                        </small>
                    )}
                 </div>
              </Card>
            </div>
          </div>

          {/* --- COLUMNA DERECHA: VISUALIZACIÓN --- */}
          <div className="col-lg-8">
              
             {/* 1. MONITOR */}
             <Card className="mb-4 position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" 
                         style={{ height: '4px', width: `${progress}%`, transition: 'width 0.5s ease', backgroundColor: '#7c3aed' }}>
                    </div>
                 )}
                 <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-2">
                        <Activity size={20} className={status === 'training' ? 'text-danger animate-pulse' : 'text-muted'} />
                        <h5 className="fw-bold mb-0">Monitor de Entrenamiento</h5>
                    </div>
                    <div className="text-end">
                       <h3 className="mb-0 fw-light" style={{color: '#7c3aed'}}>
                          {trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].inertia : '0.00'}
                       </h3>
                       <small className="text-muted fw-bold text-uppercase" style={{fontSize: '0.65rem'}}>
                           {modelType === 'gmm' ? 'BIC Score' : 'Inercia / Ruido'}
                       </small>
                    </div>
                 </div>
                 <div style={{ width: '100%', height: '150px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trainingLogs}>
                        <defs>
                          <linearGradient id="colorInertia" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <Area type="monotone" dataKey="inertia" stroke="#7c3aed" strokeWidth={3} fillOpacity={1} fill="url(#colorInertia)" isAnimationActive={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                 </div>
             </Card>

             {/* 2. RESULTADO FINAL + TABLA DE NOMBRES */}
             <div className="d-flex flex-column gap-4">
                
                {/* GRÁFICO SCATTER */}
                <Card>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">Mapa de Clusters (PCA 2D)</h5>
                        {finalMetrics && (
                            <div className="d-flex gap-4">
                                <div className="text-end">
                                    <div className="h4 mb-0 fw-bold">{finalMetrics.n_clusters}</div>
                                    <small className="text-muted text-uppercase" style={{fontSize:'0.65rem'}}>Grupos</small>
                                </div>
                                <div className="text-end">
                                    <div className="h4 mb-0 fw-bold" style={{color: '#059669'}}>{finalMetrics.silhouette}</div>
                                    <small className="text-muted text-uppercase" style={{fontSize:'0.65rem'}}>Silhouette</small>
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ width: '100%', height: '400px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                        {clusterData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis type="number" dataKey="x" name="PC1" unit="" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                                    <YAxis type="number" dataKey="y" name="PC2" unit="" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                    <Scatter name="Data Points" data={clusterData}>
                                        {clusterData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.cluster === -1 ? '#000000' : CLUSTER_COLORS[entry.cluster % CLUSTER_COLORS.length]} />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="d-flex align-items-center justify-content-center h-100 text-muted flex-column">
                                <Activity size={32} className="mb-2 opacity-25" />
                                <p className="small">Esperando resultados...</p>
                            </div>
                        )}
                    </div>
                </Card>

                {/* 3. INTERPRETACIÓN DE CLUSTERS */}
                {status === 'completed' && (
                    <Card>
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <Tag style={{ color: '#7c3aed' }} size={20} />
                            <h5 className="mb-0 fw-bold">Interpretación y Etiquetado</h5>
                        </div>
                        <p className="text-muted small">
                            Asigna un nombre clínico o de negocio a cada grupo detectado para facilitar su uso posterior.
                        </p>

                        <div className="table-responsive">
                            <table className="table table-hover table-sm align-middle small">
                                <thead className="table-light">
                                    <tr>
                                        <th>Cluster ID</th>
                                        <th>Características (Promedio)</th>
                                        <th>Nombre (Ej: Riesgo Alto)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.from({ length: finalMetrics?.n_clusters || 0 }).map((_, i) => (
                                        <tr key={i}>
                                            <td style={{width: '120px'}}>
                                                <span className="badge rounded-pill d-flex align-items-center justify-content-center" 
                                                      style={{
                                                          backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length], 
                                                          width: '80px', height: '25px'
                                                      }}>
                                                    Grupo {i}
                                                </span>
                                            </td>
                                            <td>
                                                {clusterProfiles[i] ? (
                                                    <div className="d-flex gap-1 flex-wrap">
                                                        {Object.entries(clusterProfiles[i]).slice(0, 3).map(([k, v]) => (
                                                            <span key={k} className="badge bg-light text-dark border fw-normal" style={{fontSize:'0.7rem'}}>
                                                                {k}: <strong>{v}</strong>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : <span className="text-muted fst-italic">Sin datos</span>}
                                            </td>
                                            <td style={{width: '200px'}}>
                                                <input 
                                                    type="text" 
                                                    className="form-control form-control-sm"
                                                    placeholder={`Nombre grupo ${i}...`}
                                                    value={clusterNames[i] || ''}
                                                    onChange={(e) => setClusterNames({
                                                        ...clusterNames,
                                                        [i]: e.target.value
                                                    })}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                    {modelType === 'dbscan' && clusterData.some(d => d.cluster === -1) && (
                                         <tr key="-1">
                                            <td><span className="badge bg-dark rounded-pill" style={{width: '80px'}}>Ruido</span></td>
                                            <td><small className="text-muted">Datos atípicos</small></td>
                                            <td>
                                                <input disabled value="Ruido / Outliers" className="form-control form-control-sm bg-light" />
                                            </td>
                                         </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {/* 4. VISTA DE DATOS ETIQUETADOS (CON DATOS ORIGINALES) */}
                {status === 'completed' && labeledData.length > 0 && (
                    <Card>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="d-flex align-items-center gap-2">
                                <Users style={{ color: '#7c3aed' }} size={20} />
                                <h5 className="mb-0 fw-bold">Vista de Datos Etiquetados</h5>
                            </div>
                            <span className="badge bg-light text-muted border">{labeledData.length} registros cargados (Preview)</span>
                        </div>
                        
                        <div className="table-responsive" style={{maxHeight: '400px', overflowY: 'auto'}}>
                            <table className="table table-hover table-sm small align-middle">
                                <thead className="table-light sticky-top">
                                    <tr>
                                        <th>Cluster</th>
                                        {/* Renderizamos dinámicamente las columnas del primer registro */}
                                        {Object.keys(labeledData[0])
                                            .filter(k => k !== 'cluster_id' && k !== '_id' && k !== 'dataset_id') // Filtramos IDs internos de mongo si vienen
                                            .map(key => <th key={key} className="text-uppercase" style={{fontSize: '0.7rem'}}>{key}</th>)
                                        }
                                    </tr>
                                </thead>
                                <tbody>
                                    {labeledData.map((row, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div style={{width: '12px', height: '12px', borderRadius: '50%', backgroundColor: CLUSTER_COLORS[row.cluster_id % CLUSTER_COLORS.length]}}></div>
                                                    <span className="fw-bold">{clusterNames[row.cluster_id] || `G${row.cluster_id}`}</span>
                                                </div>
                                            </td>
                                            {Object.entries(row)
                                                .filter(([k]) => k !== 'cluster_id' && k !== '_id' && k !== 'dataset_id')
                                                .map(([k, v], i) => <td key={i} className="text-muted">{v}</td>)
                                            }
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
             </div>
          </div>
        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        .animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
      `}</style>
    </div>
  );
}