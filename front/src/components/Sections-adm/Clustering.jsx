import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, Save, Settings, Database, 
  Network, RefreshCw, Users, CheckCircle, Activity, FileJson, FileCog, Info, Tag, X, PlusCircle, List, Download
} from 'lucide-react';
import { 
  AreaChart, Area, ScatterChart, Scatter, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import * as XLSX from 'xlsx';

// --- IMPORTS ---
import { runClusteringStream, saveTrainedModel, getModelos } from '../../services/ModelosService'; 
import { getDocumentosProcesados } from '../../services/datasetService';

// --- HELPER LOCAL: Formato de Bytes ---
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// --- HELPER: Calcular estadísticas legibles por humano (Promedios/Modas) ---
const calculateClusterStats = (data, nClusters) => {
    const stats = {};
    for (let i = 0; i < nClusters; i++) stats[i] = {};

    // Agrupar datos por cluster
    const grouped = data.reduce((acc, row) => {
        const cId = row.cluster_id;
        if (!acc[cId]) acc[cId] = [];
        acc[cId].push(row);
        return acc;
    }, {});

    Object.keys(grouped).forEach(cId => {
        const rows = grouped[cId];
        // Filtramos columnas técnicas
        const keys = Object.keys(rows[0]).filter(k => k !== 'cluster_id' && k !== '_id' && k !== 'dataset_id');

        const summary = {};
        keys.forEach(key => {
            const sampleValue = rows[0][key];
            
            // Si es número: Promedio
            if (typeof sampleValue === 'number') {
                const sum = rows.reduce((a, b) => a + (b[key] || 0), 0);
                const avg = (sum / rows.length).toFixed(1); 
                summary[key] = avg;
            } 
            // Si es texto: Moda (el más repetido)
            else if (typeof sampleValue === 'string') {
                const counts = {};
                rows.forEach(r => {
                    const val = r[key];
                    counts[val] = (counts[val] || 0) + 1;
                });
                const topVal = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
                summary[key] = topVal;
            }
        });
        stats[cId] = summary;
    });
    return stats;
};

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">{children}</div>
  </div>
);

const CLUSTER_COLORS = ['#7c3aed', '#db2777', '#059669', '#d97706', '#2563eb', '#dc2626', '#6366f1'];

const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'hierarchical', name: 'Agglomerative Clustering', type: 'Jerárquico' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

export default function ClusteringView() {
  // Estados de Datos
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
   
  // Estados de Configuración
  const [selectedDataset, setSelectedDataset] = useState(""); 
  const [selectedDocSQLId, setSelectedDocSQLId] = useState(null); 
  const [modelType, setModelType] = useState('kmeans');
  const [clustersK, setClustersK] = useState(3); 
  const [maxIter, setMaxIter] = useState(100);
  const [eps, setEps] = useState(0.5);
  const [minSamples, setMinSamples] = useState(5);
   
  // Estados de Entrenamiento
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]); 
  const [currentStep, setCurrentStep] = useState('');
   
  // Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [clusterData, setClusterData] = useState([]); // Datos del scatter (contiene indices y clusters)
  const [clusterProfiles, setClusterProfiles] = useState({});
  const [clusterNames, setClusterNames] = useState({});
  const [labeledDataPreview, setLabeledDataPreview] = useState([]); // Datos SOLO para preview (50 filas)
  
  // --- NUEVOS ESTADOS PARA EL MODAL Y GUARDADO ---
  const [existingModels, setExistingModels] = useState([]); 
  const [showSaveModal, setShowSaveModal] = useState(false); 
  const [saveMode, setSaveMode] = useState('new'); 
  const [newModelName, setNewModelName] = useState(''); 
  const [selectedExistingModelName, setSelectedExistingModelName] = useState(''); 
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  
  // --- ESTADO PARA EXPORTACIÓN ---
  const [isExporting, setIsExporting] = useState(false);

  // --- OPTIMIZACIÓN RENDIMIENTO (DEBOUNCE) ---
  const [debouncedClusterNames, setDebouncedClusterNames] = useState({});

  const isPredictive = ['kmeans', 'gmm'].includes(modelType);

  // 1. CARGA INICIAL
  useEffect(() => {
    const initData = async () => {
      setLoadingData(true);
      try {
        const docs = await getDocumentosProcesados();
        const clusteringDocs = docs.filter(doc => 
            doc.task_type === 'clustering' || doc.type === 'unsupervised' || !doc.task_type
        );
        const formatted = clusteringDocs.map(doc => ({
          id: doc.mongo_ref || doc._id || doc.id,
          sqlId: doc.id,
          name: doc.nombre_configuracion || "Sin nombre",
          fileName: doc.config_name,
          size: formatBytes(doc.size),
          type: 'Vectorizado'
        }));
        setDatasets(formatted);
        if (formatted.length > 0) {
            setSelectedDataset(formatted[0].id);
            setSelectedDocSQLId(formatted[0].sqlId);
        }
        const modelosPrevios = await getModelos('clustering');
        setExistingModels(modelosPrevios);
      } catch (error) {
        console.error("Error inicializando:", error);
      } finally {
        setLoadingData(false);
      }
    };
    initData();
  }, []);

  // 2. EFECTO DEBOUNCE PARA NOMBRES
  useEffect(() => {
      const handler = setTimeout(() => {
          setDebouncedClusterNames(clusterNames);
      }, 500);
      return () => clearTimeout(handler);
  }, [clusterNames]);

  // 3. CALCULO DE PERFILES HUMANOS (Tabla Interpretación)
  const humanReadableProfiles = useMemo(() => {
      if (!labeledDataPreview || labeledDataPreview.length === 0 || !finalMetrics) return {};
      return calculateClusterStats(labeledDataPreview, finalMetrics.n_clusters);
  }, [labeledDataPreview, finalMetrics]);

  const handleSelectDataset = (ds) => {
      setSelectedDataset(ds.id);
      setSelectedDocSQLId(ds.sqlId);
  };

  // 4. LÓGICA DE MEZCLA DE DATOS (PREVIEW)
  const fetchOriginalDataAndMerge = async (aiPreviewData) => {
    try {
        const response = await fetch(`http://localhost:3000/api/ingesta/documentos/${selectedDocSQLId}/preview`);
        if (!response.ok) throw new Error("Error obteniendo datos originales");
        const originalRows = await response.json();
        
        const limit = Math.min(originalRows.length, aiPreviewData.length);
        const mergedData = [];
        for (let i = 0; i < limit; i++) {
            mergedData.push({
                cluster_id: aiPreviewData[i].cluster_id,
                ...originalRows[i]
            });
        }
        setLabeledDataPreview(mergedData);

    } catch (error) {
        console.error("Error preview:", error);
        setLabeledDataPreview(aiPreviewData); 
    }
  };

  // 5. STREAMING (Lógica del gráfico en tiempo real)
  const startClustering = () => {
      if (!selectedDataset) return;
      
      // Reinicio de estados
      setStatus('training'); 
      setProgress(0); 
      setTrainingLogs([]); 
      setFinalMetrics(null); 
      setClusterData([]); 
      setClusterProfiles({}); 
      setClusterNames({}); 
      setLabeledDataPreview([]); 
      setCurrentStep('Iniciando...');

      const config = {
          datasetId: selectedDataset,
          documento_id_sql: selectedDocSQLId,
          config_name: `Clustering`,
          algorithm: modelType,
          clustersK: parseInt(clustersK),
          maxIter: parseInt(maxIter),
          eps: parseFloat(eps),
          minSamples: parseInt(minSamples)
      };

      runClusteringStream(config, (data) => {
          if (data.status === "training") {
              setTrainingLogs(prev => [...prev, { iter: data.iter, inertia: data.inertia }]);
              
              // Actualizar Scatter en tiempo real
              if (data.scatter_data) {
                  setClusterData(data.scatter_data);
              }

              setProgress((old) => Math.min(old + (100/20), 95)); 
              if(data.message) setCurrentStep(data.message);
          
          } else if (data.status === "completed") {
              setFinalMetrics(data.metrics);
              setClusterData(data.scatter_data); 
              
              if (data.cluster_profiles) setClusterProfiles(data.cluster_profiles);
              
              if (data.labeled_data_preview) {
                  fetchOriginalDataAndMerge(data.labeled_data_preview);
              }

              setStatus('completed'); 
              setProgress(100); 
              setCurrentStep(`Análisis Completado.`);
          }
      }, (err) => {
          setCurrentStep(`Error: ${err.message}`); 
          setStatus('idle');
      });
  };

  // 6. EXPORTACIÓN EXCEL CORREGIDA Y ROBUSTA
  const handleExportExcel = async () => {
    if (!finalMetrics) return alert("No hay modelo entrenado.");
    
    // Usamos Estado React en vez de document.getElementById para evitar bugs visuales
    setIsExporting(true);

    try {
        // 1. Descargar TODA la data cruda (ajusta el limit según necesites)
        const response = await fetch(`http://localhost:3000/api/ingesta/documentos/${selectedDocSQLId}/preview?limit=100000`);
        if (!response.ok) throw new Error("Error descargando dataset completo");
        const allOriginalRows = await response.json(); 

        // 2. Fusionar Datos Originales + IDs de Cluster
        // Asumimos que 'clusterData' tiene todos los puntos en el mismo orden que el dataset original
        const dataToExport = allOriginalRows.map((row, index) => {
            // Intentamos buscar el cluster correspondiente por índice
            // Si clusterData tiene menos filas, usamos -1 (ruido)
            const clusterInfo = clusterData[index];
            const clusterId = clusterInfo ? clusterInfo.cluster : -1;

            return {
                Cluster_ID: clusterId,
                Cluster_Name: clusterNames[clusterId] || `Grupo ${clusterId}`,
                ...row
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Clustering Data");
        XLSX.writeFile(workbook, `clustering_full_${datasets.find(d=>d.id===selectedDataset)?.name}.xlsx`);

    } catch (e) {
        console.error(e);
        alert("Error exportando: " + e.message);
    } finally {
        setIsExporting(false);
    }
  };

  // 7. GESTIÓN DEL MODAL
  const openSaveModal = () => {
      if (!finalMetrics) return alert("Primero debes entrenar un modelo.");
      setShowSaveModal(true);
      setSaveMessage(null);
      setNewModelName('');
      if (existingModels.length > 0) {
          setSaveMode('new'); 
          setSelectedExistingModelName(existingModels[0].nombre_modelo);
      } else {
          setSaveMode('new');
      }
  };

  const confirmSaveModel = async () => {
      let finalName = "";
      if (saveMode === 'new') {
          if (!newModelName.trim()) {
              setSaveMessage({ type: 'error', text: "Escribe un nombre para el modelo." });
              return;
          }
          finalName = newModelName;
      } else {
          if (!selectedExistingModelName) {
              setSaveMessage({ type: 'error', text: "Selecciona un modelo." });
              return;
          }
          finalName = selectedExistingModelName;
      }

      setIsSaving(true);
      setSaveMessage(null);

      try {
          const payload = {
              task_type: 'clustering',
              nombreModelo: finalName,
              datasetId: selectedDataset,
              config: {
                  algorithm: modelType,
                  clustersK: parseInt(clustersK),
                  maxIter: parseInt(maxIter),
                  eps: parseFloat(eps),
                  minSamples: parseInt(minSamples)
              },
              clusterNames: clusterNames
          };

          const response = await saveTrainedModel(payload);
          const updatedModels = await getModelos('clustering');
          setExistingModels(updatedModels);
          setSaveMessage({ type: 'success', text: `¡Guardado exitoso! Versión: ${response.version.version}` });
          
          setTimeout(() => {
              setShowSaveModal(false);
              setSaveMessage(null);
          }, 2000);

      } catch (error) {
          setSaveMessage({ type: 'error', text: error.message });
      } finally {
          setIsSaving(false);
      }
  };

  const handleSaveConfig = () => openSaveModal();

  return (
    <div className="bg-light min-vh-100 py-4 position-relative">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* HEADER */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Network className="text-purple" size={28} style={{ color: '#7c3aed' }} />
              Clustering en Tiempo Real
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento y etiquetado de datos no supervisado.</p>
          </div>
          
          <div className="d-flex gap-2">
            {status === 'completed' && (
                <>
                    <button 
                        onClick={isPredictive ? openSaveModal : handleSaveConfig}
                        className={`btn d-flex align-items-center gap-2 ${isPredictive ? 'btn-primary' : 'btn-outline-secondary bg-white'}`}
                        style={isPredictive ? { backgroundColor: '#7c3aed', borderColor: '#7c3aed' } : {}}
                    >
                        <FileCog size={16} /> 
                        {isPredictive ? 'Guardar Modelo' : 'Guardar Config'}
                    </button>
                    
                    <button 
                        onClick={handleExportExcel} 
                        disabled={isExporting}
                        className="btn btn-outline-success d-flex align-items-center gap-2 bg-white"
                    >
                      {isExporting ? (
                          <><RefreshCw className="spin-animation" size={16} /> Generando...</>
                      ) : (
                          <><Download size={16} /> Exportar Excel</>
                      )}
                    </button>
                </>
            )}
          </div>
        </div>

        <div className="row g-4">
          {/* PANEL IZQUIERDO */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              {/* SELECTOR DATOS */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#7c3aed' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Datos</h5>
                </div>
                <div className="d-flex flex-column gap-2" style={{maxHeight: '250px', overflowY: 'auto'}}>
                    {datasets.map((ds) => (
                        <div key={ds.id} onClick={() => status !== 'training' && handleSelectDataset(ds)}
                             className={`p-2 rounded border d-flex justify-content-between cursor-pointer`}
                             style={{ backgroundColor: selectedDataset === ds.id ? '#f3e8ff' : '#fff', borderColor: selectedDataset === ds.id ? '#7c3aed' : '#dee2e6' }}>
                             <span className="small fw-bold">{ds.name}</span>
                             {selectedDataset === ds.id && <CheckCircle size={16} color="#7c3aed" />}
                        </div>
                    ))}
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
                        <select value={modelType} onChange={(e) => setModelType(e.target.value)} disabled={status === 'training'} className="form-select">
                          {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                    
                    {modelType === 'dbscan' ? (
                       <div className="row g-2">
                          <div className="col-6"><label className="small text-muted">Epsilon</label><input type="number" step="0.1" className="form-control" value={eps} onChange={e => setEps(e.target.value)} /></div>
                          <div className="col-6"><label className="small text-muted">Min Samples</label><input type="number" className="form-control" value={minSamples} onChange={e => setMinSamples(e.target.value)} /></div>
                       </div>
                    ) : (
                       <div className="row g-2">
                          <div className="col-6"><label className="small text-muted">Clusters (K)</label><input type="number" className="form-control" value={clustersK} onChange={e => setClustersK(e.target.value)} /></div>
                          <div className="col-6"><label className="small text-muted">Max Iter</label><input type="number" className="form-control" value={maxIter} onChange={e => setMaxIter(e.target.value)} /></div>
                       </div>
                    )}

                    {status === 'completed' ? (
                        <button 
                            onClick={startClustering}
                            className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                            style={{ borderColor: '#7c3aed', color: '#7c3aed' }}
                        >
                            <RefreshCw size={20}/> Realizar nuevo análisis
                        </button>
                    ) : (
                        <button 
                            onClick={startClustering} 
                            disabled={status === 'training' || !selectedDataset}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0"
                            style={{ backgroundColor: status === 'training' ? '#cbd5e1' : '#7c3aed' }}
                        >
                            {status === 'training' ? (
                                <><RefreshCw className="spin-animation" size={20}/> Entrenando...</>
                            ) : (
                                <><Play size={20}/> Ejecutar</>
                            )}
                        </button>
                    )}
                    {currentStep && status === 'training' && <small className="text-center text-muted animate-pulse">{currentStep}</small>}
                 </div>
              </Card>
            </div>
          </div>

          {/* PANEL DERECHO */}
          <div className="col-lg-8">
             
             {/* --- MONITOR --- */}
             <Card className="mb-4 position-relative overflow-hidden">
                 {status === 'training' && <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.5s ease', backgroundColor: '#7c3aed' }}></div>}
                 <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-2">
                        <Activity size={20} className={status === 'training' ? "text-danger animate-pulse" : "text-muted"} />
                        <h5 className="fw-bold mb-0">Monitor de Entrenamiento</h5>
                    </div>
                    <div className="text-end">
                       <h3 className="mb-0 fw-light" style={{color: '#7c3aed'}}>{trainingLogs.length > 0 ? trainingLogs[trainingLogs.length - 1].inertia : '0.00'}</h3>
                       <small className="text-muted fw-bold text-uppercase" style={{fontSize: '0.65rem'}}>{modelType === 'gmm' ? 'BIC Score' : 'Inercia / Ruido'}</small>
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

             <div className="d-flex flex-column gap-4">
                {/* --- SCATTER PLOT --- */}
                <Card>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">Mapa de Clusters (PCA)</h5>
                        {finalMetrics && (
                            <div className="d-flex gap-4">
                                <div className="text-end"><div className="h4 mb-0 fw-bold">{finalMetrics.n_clusters}</div><small className="text-muted text-uppercase" style={{fontSize:'0.65rem'}}>Grupos</small></div>
                                <div className="text-end"><div className="h4 mb-0 fw-bold" style={{color: '#059669'}}>{finalMetrics.silhouette}</div><small className="text-muted text-uppercase" style={{fontSize:'0.65rem'}}>Silhouette</small></div>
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

                {/* --- TABLA INTERPRETACIÓN CON DATOS REALES --- */}
                {status === 'completed' && (
                    <Card>
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <Tag style={{ color: '#7c3aed' }} size={20} />
                            <h5 className="mb-0 fw-bold">Interpretación y Etiquetado</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover table-sm align-middle small">
                                <thead className="table-light">
                                    <tr>
                                        <th>Cluster ID</th>
                                        <th>Características (Resumen del Preview)</th>
                                        <th>Nombre (Ej: Riesgo Alto)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.from({ length: finalMetrics?.n_clusters || 0 }).map((_, i) => (
                                        <tr key={i}>
                                            <td style={{width: '120px'}}>
                                                <span className="badge rounded-pill d-flex align-items-center justify-content-center" 
                                                      style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length], width: '80px', height: '25px' }}>
                                                    Grupo {i}
                                                </span>
                                            </td>
                                            <td>
                                                {humanReadableProfiles[i] ? (
                                                    <div className="d-flex gap-1 flex-wrap">
                                                        {Object.entries(humanReadableProfiles[i]).slice(0, 4).map(([k, v]) => (
                                                            <span key={k} className="badge bg-light text-dark border fw-normal" style={{fontSize:'0.75rem'}}>
                                                                {k}: <strong>{v}</strong>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : <span className="text-muted fst-italic">Calculando perfil...</span>}
                                            </td>
                                            <td style={{width: '200px'}}>
                                                <input type="text" className="form-control form-control-sm" placeholder={`Nombre grupo ${i}...`} 
                                                    value={clusterNames[i] || ''} onChange={(e) => setClusterNames({...clusterNames, [i]: e.target.value})} />
                                            </td>
                                        </tr>
                                    ))}
                                    {modelType === 'dbscan' && clusterData.some(d => d.cluster === -1) && (
                                         <tr key="-1">
                                            <td><span className="badge bg-dark rounded-pill" style={{width: '80px'}}>Ruido</span></td>
                                            <td><small className="text-muted">Datos atípicos</small></td>
                                            <td><input disabled value="Ruido / Outliers" className="form-control form-control-sm bg-light" /></td>
                                         </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {/* PREVIEW DE DATOS CON NOMBRES OPTIMIZADOS */}
                {status === 'completed' && labeledDataPreview.length > 0 && (
                    <Card>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="d-flex align-items-center gap-2">
                                <Users style={{ color: '#7c3aed' }} size={20} />
                                <h5 className="mb-0 fw-bold">Vista de Datos Etiquetados</h5>
                            </div>
                            <span className="badge bg-light text-muted border">{labeledDataPreview.length} filas (Preview)</span>
                        </div>
                        <div className="table-responsive" style={{maxHeight: '400px', overflowY: 'auto'}}>
                            <table className="table table-hover table-sm small align-middle">
                                <thead className="table-light sticky-top">
                                    <tr>
                                        <th>Cluster</th>
                                        {Object.keys(labeledDataPreview[0])
                                            .filter(k => k !== 'cluster_id' && k !== '_id' && k !== 'dataset_id')
                                            .map(key => <th key={key} className="text-uppercase" style={{fontSize: '0.7rem'}}>{key}</th>)
                                        }
                                    </tr>
                                </thead>
                                <tbody>
                                    {labeledDataPreview.map((row, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div style={{width: '12px', height: '12px', borderRadius: '50%', backgroundColor: CLUSTER_COLORS[row.cluster_id % CLUSTER_COLORS.length]}}></div>
                                                    <span className="fw-bold">{debouncedClusterNames[row.cluster_id] || `G${row.cluster_id}`}</span>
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

        {/* --- MODAL DE GUARDADO (FIXED) --- */}
        {showSaveModal && (
            <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" 
                 style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                <div className="card shadow-lg border-0" style={{ width: '500px', maxWidth: '90%' }}>
                    <div className="card-header bg-white border-bottom-0 d-flex justify-content-between align-items-center pt-4 px-4">
                        <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <Save className="text-purple" size={24} style={{ color: '#7c3aed' }} />
                            Guardar Modelo
                        </h5>
                        <button className="btn btn-link text-muted p-0" onClick={() => setShowSaveModal(false)}>
                            <X size={24} />
                        </button>
                    </div>
                    <div className="card-body px-4 pb-4">
                        {saveMessage && (
                            <div className={`alert ${saveMessage.type === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center p-2 small mb-3`}>
                                {saveMessage.type === 'success' ? <CheckCircle size={16} className="me-2"/> : <Info size={16} className="me-2"/>}
                                {saveMessage.text}
                            </div>
                        )}

                        {saveMessage?.type !== 'success' && (
                            <>
                                <p className="text-muted small mb-4">
                                    Guarda este entrenamiento para usarlo en futuras inferencias.
                                </p>

                                <div className="mb-3">
                                    <div className="btn-group w-100" role="group">
                                        <input type="radio" className="btn-check" name="saveMode" id="modeNew" 
                                            checked={saveMode === 'new'} onChange={() => setSaveMode('new')} />
                                        <label className="btn btn-outline-primary" htmlFor="modeNew">
                                            <PlusCircle size={16} className="me-2 mb-1"/> Nuevo
                                        </label>

                                        <input type="radio" className="btn-check" name="saveMode" id="modeExisting" 
                                            checked={saveMode === 'existing'} onChange={() => setSaveMode('existing')} 
                                            disabled={existingModels.length === 0} />
                                        <label className="btn btn-outline-primary" htmlFor="modeExisting">
                                            <List size={16} className="me-2 mb-1"/> Existente
                                        </label>
                                    </div>
                                </div>

                                {saveMode === 'new' ? (
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Nombre</label>
                                        <input type="text" className="form-control" placeholder="Ej: Segmentación V1"
                                            value={newModelName} onChange={(e) => setNewModelName(e.target.value)} autoFocus />
                                    </div>
                                ) : (
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Seleccionar Modelo</label>
                                        <select className="form-select" value={selectedExistingModelName}
                                            onChange={(e) => setSelectedExistingModelName(e.target.value)}>
                                            <option value="">-- Selecciona --</option>
                                            {existingModels.map((m) => (
                                                <option key={m.id} value={m.nombre_modelo || m.nombre}>{m.nombre_modelo || m.nombre} (v.{m.version})</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="d-grid gap-2 mt-4">
                                    <button className="btn btn-primary py-2 fw-bold" style={{ backgroundColor: '#7c3aed', borderColor: '#7c3aed' }}
                                        onClick={confirmSaveModel} disabled={isSaving}>
                                        {isSaving ? <><RefreshCw className="spin-animation me-2" size={18}/> Guardando...</> : "Confirmar Guardado"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )}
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