import SaveModelDialog from "./SaveModelDialog";
import ExistingModelSelect from "./ExistingModelSelect";
import VersionNotes from "./VersionNotes";
import React, { useState, useEffect, memo } from 'react';
import { Play, Settings, Database, Network, RefreshCw, Users, CheckCircle, FileCog, Info, Tag, PlusCircle, List, Download, MessageSquare, Check } from 'lucide-react';
import EvaluationPanel from "./EvaluationPanel";
import { groupColor } from "./EvaluationVisuals";
import * as XLSX from 'xlsx';
import { runClusteringStream, saveTrainedModel, getModelos } from '../../services/ModelosService'; 
import { getDocumentosProcesados } from '../../services/datasetService';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">{children}</div>
  </div>
);




const MODEL_TYPES = [
  { id: 'kmeans', name: 'K-Means Clustering', type: 'Centroides' },
  { id: 'dbscan', name: 'DBSCAN', type: 'Densidad' },
  { id: 'gmm', name: 'Gaussian Mixture Models', type: 'Probabilístico' },
];

const ClusterNameInput = memo(({ index, initialName, onConfirm }) => {
    const [localName, setLocalName] = useState(initialName || '');

    useEffect(() => {
        setLocalName(initialName || '');
    }, [initialName]);

    const handleConfirm = () => {
        onConfirm(index, localName);
    };

    return (
        <div className="input-group input-group-sm">
            <input 
                type="text" 
                className="form-control" 
                placeholder={`Nombre grupo ${index}...`} 
                value={localName} 
                onChange={(e) => setLocalName(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleConfirm();
                    }
                }}
            />
            <button 
                className="btn btn-outline-success d-flex align-items-center justify-content-center" 
                type="button" 
                onClick={handleConfirm}
                title="Confirmar nombre"
            >
                <Check size={14} strokeWidth={3} />
            </button>
        </div>
    );
});

export default function ClusteringView({ initialDatasetId }) {
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState(""); 
  const [selectedDocSQLId, setSelectedDocSQLId] = useState(null); 
  const [modelType, setModelType] = useState('kmeans');
  const [clustersK, setClustersK] = useState(3); 
  const [maxIter, setMaxIter] = useState(100);
  const [eps, setEps] = useState(0.5);
  const [minSamples, setMinSamples] = useState(5);
  const [status, setStatus] = useState('idle'); 
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(null);
  const finalMetrics = result?.metrics;
  const clusterProfiles = result?.cluster_profiles;
  const labeledDataPreview = result?.labeled_data_preview;
  const [currentStep, setCurrentStep] = useState('');
  const [clusterNames, setClusterNames] = useState({});
  
  const [existingModels, setExistingModels] = useState([]); 
  const [showSaveModal, setShowSaveModal] = useState(false); 
  const [changes, setChanges] = useState("");
  const [reason, setReason] = useState("");
  const [saveMode, setSaveMode] = useState('new'); 
  const [newModelName, setNewModelName] = useState(''); 
  const [selectedExistingModelId, setSelectedExistingModelId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [isExporting, setIsExporting] = useState(false);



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
          sourceId: doc.documento_original_id,
          name: doc.nombre_configuracion || "Sin nombre",
          fileName: doc.config_name,
          size: formatBytes(doc.size),
          type: 'Vectorizado'
        }));
        
        setDatasets(formatted);
        const initial = initialDatasetId == null ? formatted[0]
          : formatted.find(item => String(item.sqlId) === String(initialDatasetId));
        if (initial) handleSelectDataset(initial);
        
        const modelosPrevios = await getModelos('clustering');
        setExistingModels(modelosPrevios);
      } catch (error) {
        console.error("Error inicializando:", error);
      } finally {
        setLoadingData(false);
      }
    };
    initData();
  }, [initialDatasetId]);

  const handleSelectDataset = (ds) => {
      setSelectedDataset(ds.id);
      setSelectedDocSQLId(ds.sourceId);
  };

  const handleConfirmClusterName = (index, newName) => {
      setClusterNames(prev => ({ ...prev, [index]: newName }));
  };

  const buildDynamicConfig = () => {
    if (modelType === 'kmeans' || modelType === 'gmm') return { clustersK: parseInt(clustersK), maxIter: parseInt(maxIter) };
    if (modelType === 'dbscan') return { eps: parseFloat(eps), minSamples: parseInt(minSamples) };
    return {};
  };

  const startClustering = () => {
      if (!selectedDataset) return;
      
      setStatus('training');
    setCurrentStep("Iniciando…");
    setResult(null);
    setSaved(null);
    setClusterNames({});
    const config = {
          datasetId: selectedDataset,
          documento_id_sql: selectedDocSQLId,
          config_name: `Clustering`,
          algorithm: modelType,
          config: buildDynamicConfig() 
      };

      runClusteringStream(config, (data) => {
      if (data.status === "training") setCurrentStep(data.message);
      if (data.status === "completed") {
        setResult(data);
        setStatus("completed");
      }
    }, error => {
      setCurrentStep(error.message);
      setStatus("idle");
    });
  };

  const handleExportExcel = async () => {
    if (!finalMetrics) return alert("No hay modelo entrenado.");
    setIsExporting(true);

    try {
        const token = localStorage.getItem("token") || "";
        const response = await fetch(`${BASE_URL}/ingesta/documentos/${selectedDocSQLId}/preview?limit=100000`, {
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Error descargando dataset completo");
        const allOriginalRows = await response.json(); 

        if (allOriginalRows.length !== result.assignments.length) {
            throw new Error("La cantidad de filas del archivo original cambió. Revisa el origen de los datos.");
        }
        const dataToExport = allOriginalRows.map((row, index) => {
            const clusterId = result.assignments[index];
            return {
                ...row,
                Cluster_ID: clusterId,
                Cluster_Name: clusterId === -1 ? "Ruido" : clusterNames[clusterId] || `Grupo ${clusterId}`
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

  const openSaveModal = () => {
      if (!finalMetrics) return alert("Primero debes entrenar un modelo.");
      setShowSaveModal(true);
      setSaveMessage(null);
      setNewModelName('');
      if (existingModels.length > 0) {
          setSaveMode('new'); 
          setSelectedExistingModelId(String(existingModels[0].modelo_id ?? ""));
      } else {
          setSaveMode('new');
      }
  };

  const confirmSaveModel = async () => {
      if (isSaving || !changes.trim() || !reason.trim()) return;
      let finalName = "";
      const existing = existingModels.find(model => String(model.modelo_id) === selectedExistingModelId);
      if (saveMode === 'new') {
          if (!newModelName.trim()) {
              setSaveMessage({ type: 'error', text: "Escribe un nombre para el modelo." });
              return;
          }
          finalName = newModelName;
      } else {
          if (!existing) {
              setSaveMessage({ type: 'error', text: "Selecciona un modelo." });
              return;
          }
          finalName = existing.nombre_modelo;
      }

      setIsSaving(true);
      setSaveMessage(null);

      try {
          const payload = {
              task_type: 'clustering',
              nombreModelo: finalName,
              model_id: saveMode === "existing" ? existing.modelo_id : null,
              version_changes: changes.trim(),
              version_reason: reason.trim(),
              datasetId: selectedDataset,
              training_id: result.training_id,
              config: result.config,
              clusterNames: clusterNames 
          };

          const response = await saveTrainedModel(payload);
          setSaved({ run_id: response.run_id, version_id: response.version.id, version: response.version.version, nombre_modelo: finalName });
          setChanges("");
          setReason("");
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



  return (
    <div className="bg-light min-vh-100 py-4 position-relative">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* HEADER */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Network className="text-purple" size={28} style={{ color: 'var(--accent)' }} />
              Clustering
            </h1>
            <p className="text-muted mt-1 mb-0">Entrenamiento y etiquetado de datos no supervisado.</p>
          </div>
          
          <div className="d-flex gap-2">
            {status === 'completed' && (
                <>
                    <button 
                        onClick={openSaveModal}
                        className="btn btn-primary d-flex align-items-center gap-2"
                    >
                        <FileCog size={16} /> Guardar Modelo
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
          {/* CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: 'var(--accent)' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Dataset</h5>
                </div>
                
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
                              borderColor: selectedDataset === ds.id ? '#304d9a' : '#dee2e6',
                              backgroundColor: selectedDataset === ds.id ? 'var(--tint)' : 'var(--surface)'
                            }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <MessageSquare size={18} style={{ color: selectedDataset === ds.id ? '#304d9a' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>{ds.name}</p>
                                <small className="text-muted">{ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: 'var(--accent)' }} />}
                          </div>
                        ))}
                    </div>
                )}
                <div className="mt-3">
                    <small className="text-muted d-flex align-items-center gap-1">
                       <Info size={14}/> Selecciona un dataset procesado sin variable Target.
                    </small>
                </div>
              </Card>

              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Settings style={{ color: 'var(--accent)' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración</h5>
                </div>

                 <div className="d-flex flex-column gap-3">
                    <div>
                        <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
                        <select value={modelType} onChange={(e) => setModelType(e.target.value)} disabled={status !== 'idle'} className="form-select">
                          {MODEL_TYPES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                    
                    <div className="p-3 bg-light rounded border">
                      {modelType === 'dbscan' ? (
                         <div className="row g-2">
                            <div className="col-12"><label className="form-label text-muted small fw-bold">Epsilon (Radio de Vecindad)</label><input type="number" step="0.1" className="form-control form-control-sm" value={eps} onChange={e => setEps(e.target.value)} disabled={status !== 'idle'}/></div>
                            <div className="col-12"><label className="form-label text-muted small fw-bold">Muestras Mínimas</label><input type="number" className="form-control form-control-sm" value={minSamples} onChange={e => setMinSamples(e.target.value)} disabled={status !== 'idle'}/></div>
                         </div>
                      ) : (
                         <div className="row g-2">
                            <div className="col-12"><label className="form-label text-muted small fw-bold">Número de Clusters (K)</label><input type="number" className="form-control form-control-sm" value={clustersK} onChange={e => setClustersK(e.target.value)} disabled={status !== 'idle'}/></div>
                            <div className="col-12"><label className="form-label text-muted small fw-bold">Iteraciones Máximas</label><input type="number" className="form-control form-control-sm" value={maxIter} onChange={e => setMaxIter(e.target.value)} disabled={status !== 'idle'}/></div>
                         </div>
                      )}
                    </div>

                    {status === 'completed' ? (
                        <button 
                            onClick={() => { setResult(null); setSaved(null); setCurrentStep(""); setStatus("idle"); }}
                            className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                            style={{ borderColor: '#304d9a', color: 'var(--accent)' }}
                        >
                            <RefreshCw size={20}/> Nuevo Entrenamiento
                        </button>
                    ) : (
                        <button 
                            onClick={startClustering} 
                            disabled={status === 'training' || !selectedDataset}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0 transition-all"
                            style={{ 
                                backgroundColor: status === 'training' ? '#cbd5e1' : '#304d9a',
                                cursor: status === 'training' ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {status === 'training' ? (
                                <><RefreshCw className="spin-animation" size={20}/> Entrenando...</>
                            ) : (
                                <><Play size={20}/> Iniciar Entrenamiento</>
                            )}
                        </button>
                    )}
                 </div>
              </Card>
            </div>
          </div>

          {/* VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-grid gap-3" style={{gridTemplateColumns:"minmax(0,1fr)"}}>
              <EvaluationPanel task="clustering" status={status} message={currentStep} result={result} saved={saved}/>
              {/* TABLA INTERPRETACIÓN */}
                {status === 'completed' && (
                    <Card>
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <Tag style={{ color: 'var(--accent)' }} size={20} />
                            <h5 className="mb-0 fw-bold">Interpretación y Etiquetado</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover table-sm align-middle small">
                                <thead className="table-light">
                                    <tr>
                                        <th>Cluster ID</th>
                                        <th>Promedios de las variables procesadas</th>
                                        <th>Nombre (Ej: Riesgo Alto)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.from({ length: finalMetrics?.n_clusters || 0 }).map((_, i) => (
                                        <tr key={i}>
                                            <td style={{width: '120px'}}>
                                                <span className="badge rounded-pill d-flex align-items-center justify-content-center" 
                                                      style={{ backgroundColor: groupColor(i), width: '80px', height: '25px', color: 'white' }}>
                                                    Grupo {i}
                                                </span>
                                            </td>
                                            <td>
                                                {clusterProfiles[i] ? (
                                                    <div className="d-flex gap-1 flex-wrap">
                                                        {Object.entries(clusterProfiles[i]).slice(0, 4).map(([k, v]) => (
                                                            <span key={k} className="badge bg-light text-dark border fw-normal" style={{fontSize:'0.75rem'}}>
                                                                {k}: <strong>{v}</strong>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : <span className="text-muted fst-italic">Calculando perfil...</span>}
                                            </td>
                                            <td style={{width: '280px'}}>
                                                <ClusterNameInput 
                                                    index={i} 
                                                    initialName={clusterNames[i]} 
                                                    onConfirm={handleConfirmClusterName} 
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {/* PREVIEW DE DATOS */}
                {status === 'completed' && labeledDataPreview && labeledDataPreview.length > 0 && (
                    <Card>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="d-flex align-items-center gap-2">
                                <Users style={{ color: 'var(--accent)' }} size={20} />
                                <h5 className="mb-0 fw-bold">Datos procesados con su grupo</h5>
                            </div>
                            <span className="badge bg-light text-muted border">{labeledDataPreview.length} filas de muestra</span>
                        </div>
                        <div className="table-responsive" style={{maxHeight: '400px', overflowY: 'auto'}}>
                            <table className="table table-hover table-sm small align-middle">
                                <thead className="table-light sticky-top">
                                    <tr>
                                        <th>Cluster</th>
                                        {Object.keys(labeledDataPreview[0])
                                            .filter(k => k !== 'cluster_id' && k !== 'cluster')
                                            .map(key => <th key={key} className="text-uppercase" style={{fontSize: '0.7rem'}}>{key}</th>)
                                        }
                                    </tr>
                                </thead>
                                <tbody>
                                    {labeledDataPreview.map((row, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div style={{width: '12px', height: '12px', borderRadius: '50%', backgroundColor: groupColor(row.cluster_id)}}></div>
                                                    <span className="fw-bold">{row.cluster_id === -1 ? "Ruido" : clusterNames[row.cluster_id] || `Grupo ${row.cluster_id}`}</span>
                                                </div>
                                            </td>
                                            {Object.entries(row)
                                                .filter(([k]) => k !== 'cluster_id' && k !== 'cluster')
                                                .map(([k, v], i) => <td key={i} className="text-muted">{typeof v === 'number' ? v.toFixed(2) : v}</td>)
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

        {/* MODAL DE GUARDADO */}
        {showSaveModal && (
            <SaveModelDialog saving={isSaving} onDismiss={() => setShowSaveModal(false)}>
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
                              <input type="text" className="form-control" aria-label="Nombre del modelo" placeholder="Nombre del modelo"
                                  value={newModelName} onChange={(e) => setNewModelName(e.target.value)} autoFocus />
                          </div>
                      ) : (
                          <div className="mb-3">
                              <label className="form-label fw-bold small">Seleccionar Modelo</label>
                              <ExistingModelSelect versions={existingModels} selectedId={selectedExistingModelId}
                              onSelect={setSelectedExistingModelId} />
                          </div>
                      )}

                      <VersionNotes changes={changes} reason={reason} setChanges={setChanges}
                          setReason={setReason} saving={isSaving} firstVersion={saveMode === 'new'} />
                      <div className="d-grid gap-2 mt-4">
                          <button className="btn btn-primary py-2 fw-bold" style={{ backgroundColor: '#304d9a', borderColor: '#304d9a' }}
                              onClick={confirmSaveModel} disabled={isSaving || !changes.trim() || !reason.trim()}>
                              {isSaving ? <><RefreshCw className="spin-animation me-2" size={18}/> Guardando...</> : "Confirmar Guardado"}
                          </button>
                      </div>
                  </>
              )}
            </SaveModelDialog>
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