import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Folder, FileText, FileSpreadsheet, FileJson, Image as ImageIcon, Search, Download, Trash2,
  AlertCircle, HardDrive, Database, Layers,
  BrainCircuit, TrendingUp, Sliders, RefreshCw, FileDigit
} from 'lucide-react';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

const getToken = () => localStorage.getItem("token") || "";

const getDocumentos = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentos`, {
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error("Error fetching raw docs");
  return await res.json();
};

const getDocumentosProce = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentosprocesados`, {
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error("Error fetching processed docs");
  return await res.json();
};

// UTILIDADES
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('es-CL', { 
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
    });
};

const getExtension = (filename) => {
    if (!filename) return "unknown";
    if (filename.indexOf('.') === -1) return 'dataset';
    return filename.slice((filename.lastIndexOf(".") - 1 >>> 0) + 2);
};

// COMPONENTES UI
const Badge = ({ children, type = "light", className="" }) => {
  const styles = {
    light: { bg: '#f8f9fa', text: '#6c757d', border: '#dee2e6' },
    primary: { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' },
    success: { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' },
    warning: { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
    purple: { bg: '#faf5ff', text: '#7e22ce', border: '#e9d5ff' },
    info:    { bg: '#f0f9ff', text: '#0369a1', border: '#bae6fd' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className={`badge rounded-pill fw-medium px-2 py-1 d-inline-flex align-items-center gap-1 border ${className}`} 
          style={{ backgroundColor: style.bg, color: style.text, borderColor: style.border, fontSize: '0.75rem', letterSpacing: '0.02em' }}>
      {children}
    </span>
  );
};

const SkeletonRow = () => (
    <div className="d-flex align-items-center px-3 py-3 border-bottom">
        <div style={{width: '40%'}} className="d-flex align-items-center gap-3">
            <div className="bg-light rounded flex-shrink-0" style={{width: 40, height: 40}}></div>
            <div className="w-100">
                <div className="bg-light rounded mb-2" style={{height: 16, width: '70%'}}></div>
                <div className="bg-light rounded" style={{height: 12, width: '40%'}}></div>
            </div>
        </div>
        <div style={{width: '15%'}}>
            <div className="bg-light rounded-pill" style={{height: 22, width: 70}}></div>
        </div>
        <div style={{width: '15%'}}>
            <div className="bg-light rounded-pill" style={{height: 22, width: 100}}></div>
        </div>
        <div style={{width: '10%'}}>
            <div className="bg-light rounded" style={{height: 14, width: 50}}></div>
        </div>
        <div style={{width: '15%'}} className="d-flex justify-content-end">
            <div className="bg-light rounded" style={{height: 14, width: 90}}></div>
        </div>
        <div style={{width: '5%'}} className="d-flex justify-content-end gap-2 ps-2">
            <div className="bg-light rounded-circle" style={{width: 18, height: 18}}></div>
            <div className="bg-light rounded-circle" style={{width: 18, height: 18}}></div>
        </div>
    </div>
);

export default function FileManager({ onNavigate, navContext }) {
  const [rawFiles, setRawFiles] = useState([]);
  const [processedFiles, setProcessedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeZone, setActiveZone] = useState('raw');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const contextApplied = useRef(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
        const [rawRes, proceRes] = await Promise.all([
            getDocumentos(),
            getDocumentosProce()
        ]);

        const mapRaw = (item) => ({
            id: item.id,
            name: item.titulo,
            task: item.task_type || 'N/A',
            target: null, 
            size: item.size, 
            date: formatDate(item.creado_en),
            type: getExtension(item.titulo),
            origin: 'Subida Manual'
        });

        const mapProcessed = (item) => ({
            id: item.id,
            name: item.config_name || item.nombre_configuracion || "Sin nombre",
            task: item.task_type,
            target: item.target_column || item.target_name || null,
            size: item.stats?.size || item.size || 0,
            date: formatDate(item.created_at),
            type: 'dataset',
            origin: `Origen ID: ${item.documento_original_id || item.source_dataset_id}`
        });

        const raw = Array.isArray(rawRes) ? rawRes.map(mapRaw) : [];
        const processed = Array.isArray(proceRes) ? proceRes.map(mapProcessed) : [];

        setRawFiles(raw);
        setProcessedFiles(processed);

        return { raw, processed };

    } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los archivos. Verifique la conexión con la API.");
        return { raw: [], processed: [] };
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData().then(({ raw, processed }) => {
      if (!navContext || contextApplied.current) return;

      const { highlightDataset, datasetId } = navContext;

      let match = null;
      let zone = 'raw';

      if (highlightDataset || datasetId) {
        match = processed.find(f =>
          (highlightDataset && f.name === highlightDataset) ||
          (datasetId && (String(f.id) === String(datasetId) || f.origin?.includes(String(datasetId))))
        );
        if (match) {
          zone = 'processed';
        } else {
          match = raw.find(f =>
            (highlightDataset && f.name === highlightDataset) ||
            (datasetId && String(f.id) === String(datasetId))
          );
          zone = 'raw';
        }
      }

      if (match) {
        contextApplied.current = true;
        setActiveZone(zone);
        setSelectedFile(match);

        setTimeout(() => {
          const el = document.getElementById(`file-row-${match.id}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 150);
      }
    });
  }, [navContext, loadData]);

  useEffect(() => {
    contextApplied.current = false;
  }, [navContext]);

  const currentList = activeZone === 'raw' ? rawFiles : processedFiles;
  
  const filteredFiles = useMemo(() => {
    return currentList.filter(f => 
        f.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [currentList, searchTerm]);

  const stats = useMemo(() => {
    const totalSize = currentList.reduce((acc, curr) => acc + (Number(curr.size) || 0), 0);
    return {
        count: currentList.length,
        size: formatBytes(totalSize)
    };
  }, [currentList]);

  const getIcon = (type) => {
    const t = type.toLowerCase();
    if (['csv', 'xlsx', 'xls'].includes(t)) return <FileSpreadsheet size={24} className="text-success" />;
    if (['json', 'xml'].includes(t)) return <FileJson size={24} className="text-warning" />;
    if (['parquet', 'bin', 'dataset'].includes(t)) return <Database size={24} className="text-primary" />;
    if (['png', 'jpg'].includes(t)) return <ImageIcon size={24} className="text-info" />;
    return <FileText size={24} className="text-secondary" />;
  };

  const getModeloBadge = (taskType) => {
    switch(taskType) {
        case 'clustering': return <Badge type="purple"><Layers size={12}/> Cluster</Badge>;
        case 'classification': return <Badge type="warning"><BrainCircuit size={12}/> Clasif.</Badge>;
        case 'prediction': return <Badge type="success"><TrendingUp size={12}/> Predic.</Badge>;
        case 'optimization': return <Badge type="primary"><Sliders size={12}/> Optim.</Badge>;
        default: return <span className="text-muted small">-</span>;
    }
  };

  const getTargetBadge = (targetName) => {
      if (!targetName) return <span className="text-muted small opacity-50">-</span>;
      return <span className="file-target" title={targetName}>{String(targetName).split(/(?<=[_-])/).map((part, index) =>
          <React.Fragment key={index}>{part}<wbr/></React.Fragment>
      )}</span>;
  };

  const handleDelete = async (e, id) => {
      e.stopPropagation();
      if(window.confirm("¿Estás seguro de eliminar este archivo permanentemente?")) {
          try {
              const endpoint = activeZone === 'raw' 
                  ? `${BASE_URL}/ingesta/documentos/${id}` 
                  : `${BASE_URL}/ingesta/documentosprocesados/${id}`;
              
              const res = await fetch(endpoint, {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${getToken()}` }
              });

              if(!res.ok) throw new Error("No se pudo eliminar el archivo. Intente de nuevo.");
              
              loadData();
          } catch (error) {
              alert(error.message);
          }
      }
  };

  const openDataset = (event, file) => {
    event.stopPropagation();
    const routes = { prediction: "prediction", classification: "clasification", clustering: "clustering" };
    const menu = activeZone === "raw" ? "procesamiento" : routes[file.task];
    if (!menu) return alert("No hay un entrenamiento disponible para este tipo de datos.");
    onNavigate(menu, { initialDatasetId: file.id });
  };

  const handleDownloadReal = async (e, item) => {
    e.stopPropagation();
    
    try {
        const endpointBase = activeZone === 'raw' ? 'documentos' : 'documentosprocesados';
        const downloadUrl = `${BASE_URL}/ingesta/${endpointBase}/${item.id}/download?format=csv`;
        
        const response = await fetch(downloadUrl, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || response.statusText);
        }

        const blob = await response.blob();
        
        let filename = `${item.name.replace(/ /g, "_")}.csv`;
        const disposition = response.headers.get('Content-Disposition');
        if (disposition && disposition.indexOf('filename=') !== -1) {
            const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/; 
            const matches = filenameRegex.exec(disposition);
            if (matches != null && matches[1]) { 
                filename = matches[1].replace(/['"]/g, '');
            }
        }

        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);

    } catch (error) {
        console.error("Error descargando el archivo:", error);
        alert(`Error al descargar: ${error.message}`);
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* HEADER & STATS */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h4 fw-bold text-dark d-flex align-items-center gap-3 mb-1">
              <div className="bg-white p-2 rounded-3 border shadow-sm text-primary">
                <HardDrive size={24} />
              </div>
              Data Lake Manager
            </h1>
            <p className="text-muted ms-1 mb-0 small">Gestión centralizada de activos de datos</p>
          </div>
          
          <div className="d-flex gap-3">
             <div className="bg-white px-3 py-2 rounded-3 border shadow-sm d-flex align-items-center gap-3">
                <div className="text-end lh-1">
                    <div className="fw-bold fs-5">{stats.count}</div>
                    <div className="text-uppercase text-muted" style={{fontSize: '0.65rem'}}>Archivos</div>
                </div>
                <div className="vr opacity-25"></div>
                <div className="text-end lh-1">
                    <div className="fw-bold fs-5">{stats.size}</div>
                    <div className="text-uppercase text-muted" style={{fontSize: '0.65rem'}}>Total Espacio</div>
                </div>
             </div>

             <button 
                onClick={loadData} 
                disabled={loading}
                className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
             >
                <RefreshCw size={18} className={loading ? "spin-animation" : ""} /> 
                <span className="d-none d-md-inline">{loading ? "Sincronizando..." : "Refrescar"}</span>
             </button>
          </div>
        </div>


        {error && (
            <div className="alert alert-danger shadow-sm border-0 d-flex align-items-center gap-2 mb-4">
                <AlertCircle size={18} /> {error}
            </div>
        )}

        <div className="row g-4">
          {/* SIDEBAR NAVIGATION */}
          <div className="col-lg-2">
             <div className="d-flex flex-column gap-2 sticky-top" style={{top: '20px'}}>
                <button 
                    onClick={() => { setActiveZone('raw'); setSelectedFile(null); setSearchTerm(''); }}
                    className={`d-flex align-items-center justify-content-between gap-1 px-2 py-3 rounded-3 border text-start transition-all ${activeZone === 'raw' ? 'bg-primary text-white border-primary shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                    <div className="d-flex align-items-center gap-2">
                        <Folder size={18} className={activeZone === 'raw' ? 'text-white' : 'text-primary'} />
                        <span className="fw-semibold">Raw Data</span>
                    </div>
                    {rawFiles.length > 0 && <span className="badge file-count rounded-pill">{rawFiles.length}</span>}
                </button>

                <button 
                    onClick={() => { setActiveZone('processed'); setSelectedFile(null); setSearchTerm(''); }}
                    className={`d-flex align-items-center justify-content-between gap-1 px-2 py-3 rounded-3 border text-start transition-all ${activeZone === 'processed' ? 'bg-success text-white border-success shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                     <div className="d-flex align-items-center gap-2">
                        <Database size={18} className={activeZone === 'processed' ? 'text-white' : 'text-success'} />
                        <span className="fw-semibold">Procesados</span>
                    </div>
                    {processedFiles.length > 0 && <span className="badge file-count rounded-pill">{processedFiles.length}</span>}
                </button>
             </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="col-lg-10">
            <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
                {/* TOOLBAR */}
                <div className="card-header bg-white border-bottom p-3 d-flex justify-content-between align-items-center">
                    <h6 className="fw-bold mb-0 text-uppercase text-muted letter-spacing-1">
                        {activeZone === 'raw' ? 'Archivos Sin Procesar' : 'Datasets Listos'}
                    </h6>
                    <div className="input-group" style={{ maxWidth: '300px' }}>
                        <span className="input-group-text bg-light border-end-0"><Search size={16} /></span>
                        <input 
                            type="text" 
                            className="form-control bg-light border-start-0" 
                            placeholder="Buscar..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="file-scroll">
                <div className="file-grid file-heading px-3 py-2 bg-light text-muted fw-bold text-uppercase border-bottom" style={{fontSize: '0.75rem'}}>
                    <div>Archivo</div>
                    <div>Modelo</div>
                    <div>Objetivo (Y)</div>
                    <div title={activeZone === "processed" ? "Estimación de las variables procesadas. El CSV puede tener otro tamaño." : undefined}>Tamaño</div>
                    <div>Fecha</div>
                    <div className="text-center">Acciones</div>
                </div>

                <div className="file-rows">
                    {loading ? (
                        <>{[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}</>
                    ) : filteredFiles.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                            <div className="mb-3 opacity-25">
                                {activeZone === 'raw' ? <Folder size={48} /> : <Database size={48} />}
                            </div>
                            <p className="mb-0">No se encontraron archivos en esta zona.</p>
                        </div>
                    ) : (
                        <div className="d-flex flex-column">
                            {filteredFiles.map((file) => (
                                <div 
                                    key={file.id}
                                    id={`file-row-${file.id}`}
                                    onClick={() => setSelectedFile(file)}
                                    className={`file-grid align-items-center px-3 py-3 border-bottom transition-all cursor-pointer group-hover ${
                                        selectedFile?.id === file.id
                                            ? 'bg-primary bg-opacity-10'
                                            : 'bg-white hover-bg-light'
                                    }`}
                                >
                                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                                        <div className={`p-2 rounded border shadow-sm flex-shrink-0 ${selectedFile?.id === file.id ? 'bg-primary bg-opacity-10' : 'bg-white'}`}>
                                            {getIcon(file.type)}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="fw-bold text-dark text-truncate" title={file.name}>
                                                {file.name}
                                            </div>
                                            <div className="text-muted text-truncate d-flex align-items-center gap-1" style={{fontSize: '0.75rem'}}>
                                                <FileDigit size={10}/> {activeZone === 'processed' ? 'Procesado' : file.type.toUpperCase()} • {file.origin}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div>{getModeloBadge(file.task)}</div>
                                    <div>{getTargetBadge(file.target)}</div>
                                    <div className="text-muted small fw-medium">{formatBytes(file.size)}</div>
                                    <div className="text-muted small">{file.date}</div>
                                    <div className="file-actions">
                                        <button className="btn btn-light btn-sm" type="button"
                                            title="Descargar CSV" aria-label={`Descargar CSV de ${file.name}`}
                                            onClick={e => handleDownloadReal(e, file)}>
                                            <Download size={16}/> CSV
                                        </button>
                                        <button className="btn btn-light btn-sm" type="button"
                                            title={activeZone === "raw" ? "Ir a Preprocesamiento" : "Ir a Entrenamiento"}
                                            aria-label={`${activeZone === "raw" ? "Preprocesar" : "Entrenar con"} ${file.name}`}
                                            onClick={e => openDataset(e, file)}>
                                            {activeZone === "raw" ? <Sliders size={16}/> : <BrainCircuit size={16}/>}
                                        </button>
                                        <button type="button" className="btn btn-sm btn-link text-danger"
                                            title="Eliminar" aria-label={`Eliminar ${file.name}`}
                                            onClick={e => handleDelete(e, file.id)}>
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                </div>
            </div>

          </div>
        </div>
      </div>
      
      <style>{`
        .hover-lift:hover { transform: translateY(-2px); transition: all 0.2s; }
        .hover-bg-light:hover { background-color: #f8f9fa !important; }
        .spin-animation { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}