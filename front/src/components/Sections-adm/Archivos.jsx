import React, { useState, useEffect, useCallback } from 'react';
import { 
  Folder, FileText, FileSpreadsheet, FileJson, Image as ImageIcon,
  MoreVertical, Search, Filter, Download, Trash2, CheckCircle, 
  Clock, AlertCircle, HardDrive, Database, ArrowRight, Archive, Layers, 
  BrainCircuit, TrendingUp, Sliders,
  RefreshCw, Cpu
} from 'lucide-react';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

// --- Funciones API (Definidas fuera del componente o dentro de un archivo de servicios) ---
const getDocumentos = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentos`);
  if (!res.ok) throw new Error("Error al obtener la lista de documentos");
  return await res.json();
};

const getDocumentosProce = async () => {  
  const res = await fetch(`${BASE_URL}/ingesta/documentosprocesados`);
  if (!res.ok) throw new Error("Error al obtener la lista de documentos procesados");
  return await res.json();
};

// --- Utilidades ---
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '-'; // Si no hay size, mostramos guión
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
    // Si no tiene punto, devolvemos 'dataset' genérico
    if (filename.indexOf('.') === -1) return 'dataset';
    return filename.slice((filename.lastIndexOf(".") - 1 >>> 0) + 2);
};

// --- Componentes UI ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">{children}</div>
  </div>
);

const Badge = ({ children, type = "light" }) => {
  const styles = {
    light: { bg: '#f8f9fa', text: '#6c757d', border: '#e9ecef' },
    primary: { bg: '#eff6ff', text: '#2563eb', border: '#dbeafe' },
    success: { bg: '#f0fdf4', text: '#16a34a', border: '#dcfce7' },
    warning: { bg: '#fff7ed', text: '#ea580c', border: '#ffedd5' },
    purple: { bg: '#f5f3ff', text: '#7c3aed', border: '#ede9fe' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 border" style={{ backgroundColor: style.bg, color: style.text, borderColor: style.border, fontSize: '0.7rem' }}>
      {children}
    </span>
  );
};

export default function FileManager() {
  const [rawFiles, setRawFiles] = useState([]);
  const [processedFiles, setProcessedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeZone, setActiveZone] = useState('raw');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
        const [rawRes, proceRes] = await Promise.all([
            getDocumentos(),
            getDocumentosProce()
        ]);

        // Mapeo Inteligente según la tabla SQL
        const mapFile = (item, zone) => {
            // Lógica para RAW (Tabla documentos)
            if (zone === 'raw') {
                return {
                    id: item.id,
                    name: item.titulo,
                    task: item.task_type,
                    size: formatBytes(item.size),  
                    date: formatDate(item.creado_en),
                    type: getExtension(item.titulo),
                    status: 'pending',
                    zone: 'raw',
                    rawObject: item
                };
            }
            // Lógica para PROCESSED (Tabla datasets_procesados)
            return {
                id: item.id,
                name: item.nombre_configuracion, 
                task: item.task_type,
                size: item.size ? formatBytes(item.size) : '-', 
                date: formatDate(item.created_at),
                type: 'parquet', // Asumimos parquet o vector para procesados
                status: 'ready',
                origin: `Doc ID: ${item.documento_original_id}`,
                zone: 'processed',
                rawObject: item
            };
        };

        setRawFiles(Array.isArray(rawRes) ? rawRes.map(f => mapFile(f, 'raw')) : []);
        setProcessedFiles(Array.isArray(proceRes) ? proceRes.map(f => mapFile(f, 'processed')) : []);

    } catch (err) {
        console.error(err);
        setError("Error de conexión al cargar archivos.");
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const currentList = activeZone === 'raw' ? rawFiles : processedFiles;
  const filteredFiles = currentList.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getIcon = (type) => {
    const t = type.toLowerCase();
    if (['csv', 'xlsx', 'xls'].includes(t)) return <FileSpreadsheet size={20} className="text-success" />;
    if (['json', 'xml'].includes(t)) return <FileJson size={20} className="text-warning" />;
    if (['zip', 'rar', 'parquet', 'bin', 'dataset'].includes(t)) return <Database size={20} className="text-primary" />;
    if (['png', 'jpg', 'jpeg'].includes(t)) return <ImageIcon size={20} className="text-info" />;
    return <FileText size={20} className="text-secondary" />;
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <Badge type="light"><Clock size={10} /> Pendiente</Badge>;
      case 'processing': return <Badge type="primary"><RefreshCw size={10} className="spin-animation" /> Procesando</Badge>;
      case 'ready': return <Badge type="success"><CheckCircle size={10} /> Listo para IA</Badge>;
      case 'error': return <Badge type="warning"><AlertCircle size={10} /> Error</Badge>;
      default: return <Badge type="light">{status}</Badge>;
    }
  };

  const getModeloBadge = (taskType) => {
    switch(taskType) {
        case 'clustering': 
            return <Badge type="purple"><Layers size={10}/> Agrupamiento</Badge>;
        case 'classification': 
            return <Badge type="warning"><BrainCircuit size={10}/> Clasificación</Badge>;
        case 'prediction': 
            return <Badge type="success"><TrendingUp size={10}/> Predicción</Badge>;
        case 'optimization': 
            return <Badge type="primary"><Sliders size={10}/> Optimización</Badge>;
        default: 
            return <Badge type="light">General</Badge>;
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-3 mb-1">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                <HardDrive size={28} />
              </div>
              Gestor de Archivos (Data Lake)
            </h1>
            <p className="text-muted ms-1 mb-0">Explora, organiza y gestiona el ciclo de vida de los datos.</p>
          </div>
          
          <div className="d-flex gap-4 align-items-center">
             <button 
                onClick={loadData} 
                disabled={loading}
                className="btn btn-primary d-flex align-items-center gap-2"
             >
                <RefreshCw size={18} className={loading ? "spin-animation" : ""} /> 
                {loading ? "Sincronizando..." : "Sincronizar"}
             </button>
          </div>
        </div>

        {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
                <AlertCircle size={18} /> {error}
            </div>
        )}

        <div className="row g-4">
          {/* SIDEBAR */}
          <div className="col-lg-3 col-xl-2">
             <div className="d-flex flex-column gap-3">
                <button 
                    onClick={() => { setActiveZone('raw'); setSelectedFile(null); }}
                    className={`d-flex align-items-center justify-content-between p-3 rounded-3 border transition-all text-start ${activeZone === 'raw' ? 'bg-primary text-white border-primary shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                    <div className="d-flex align-items-center gap-3">
                        <Folder size={20} className={activeZone === 'raw' ? 'text-white' : 'text-primary'} />
                        <div>
                            <div className="fw-bold">Landing Zone</div>
                            <div className={`small ${activeZone === 'raw' ? 'text-white opacity-75' : 'text-muted'}`}>No procesados</div>
                        </div>
                    </div>
                    <span className={`badge rounded-pill ${activeZone === 'raw' ? 'bg-white text-primary' : 'bg-light text-dark'}`}>
                        {rawFiles.length}
                    </span>
                </button>

                <button 
                    onClick={() => { setActiveZone('processed'); setSelectedFile(null); }}
                    className={`d-flex align-items-center justify-content-between p-3 rounded-3 border transition-all text-start ${activeZone === 'processed' ? 'bg-success text-white border-success shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                     <div className="d-flex align-items-center gap-3">
                        <Database size={20} className={activeZone === 'processed' ? 'text-white' : 'text-success'} />
                        <div>
                            <div className="fw-bold">Curated Zone</div>
                            <div className={`small ${activeZone === 'processed' ? 'text-white opacity-75' : 'text-muted'}`}>Listos para ML</div>
                        </div>
                    </div>
                    <span className={`badge rounded-pill ${activeZone === 'processed' ? 'bg-white text-success' : 'bg-light text-dark'}`}>
                        {processedFiles.length}
                    </span>
                </button>
             </div>
          </div>

          {/* LISTA */}
          <div className="col-lg-9 col-xl-10">
            <Card className="h-100">
                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                    <h5 className="fw-bold mb-0">
                        {activeZone === 'raw' ? 'Archivos sin Procesar' : 'Datasets Procesados'}
                    </h5>
                    <div className="d-flex gap-2">
                        <div className="input-group" style={{ width: '300px' }}>
                            <span className="input-group-text bg-light border-end-0"><Search size={16} /></span>
                            <input 
                                type="text" 
                                className="form-control bg-light border-start-0" 
                                placeholder="Buscar archivo..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {loading && filteredFiles.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <RefreshCw size={32} className="spin-animation mb-3 opacity-50" />
                        <p>Cargando datos...</p>
                    </div>
                ) : (
                    <>
                        {filteredFiles.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <Folder size={48} className="mb-3 opacity-25" />
                                <p>No se encontraron archivos.</p>
                            </div>
                        ) : (
                            <div className="d-flex flex-column gap-2">
                                <div className="d-flex px-3 py-2 text-muted small fw-bold text-uppercase border-bottom mb-1">
                                    <div style={{width: '40%'}}>Nombre</div>
                                    <div style={{width: '15%'}}>Estado</div>
                                    <div style={{width: '10%'}}>Modelo</div>
                                    <div style={{width: '10%'}}>Tamaño</div>
                                    <div style={{width: '15%'}}>Fecha</div>
                                    <div style={{width: '10%'}} className="text-end">Acciones</div>
                                </div>
                                
                                {filteredFiles.map((file) => (
                                    <div 
                                        key={file.id} 
                                        onClick={() => setSelectedFile(file)}
                                        className={`d-flex align-items-center px-3 py-3 rounded-3 border bg-white transition-all cursor-pointer ${selectedFile?.id === file.id ? 'border-primary ring-1 shadow-sm' : 'border-light hover-bg-light'}`}
                                    >
                                        <div className="d-flex align-items-center gap-3" style={{width: '40%'}}>
                                            <div className="p-2 rounded bg-light border">
                                                {getIcon(file.type)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="fw-bold text-dark text-truncate" title={file.name}>{file.name}</div>
                                                {file.origin && <div className="text-muted small text-truncate" style={{fontSize: '0.75rem'}}>Origen: {file.origin}</div>}
                                            </div>
                                        </div>
                                        <div style={{ width: '15%', paddingInline: '8px' }}>{getStatusBadge(file.status)}</div>
                                        <div style={{width: '10%'}}>{getModeloBadge(file.task)}</div>
                                        <div className="text-muted small" style={{width: '10%'}}>
                                            {file.size || <span className="text-muted opacity-50">-</span>}
                                        </div>
                                        <div className="text-muted small" style={{width: '15%'}}>{file.date}</div>
                                        <div style={{width: '10%'}} className="d-flex justify-content-end gap-2">
                                            {activeZone === 'raw' ? (
                                                <button className="btn btn-sm btn-light text-primary" title="Procesar"><RefreshCw size={16} /></button>
                                            ) : (
                                                <button className="btn btn-sm btn-light text-success" title="Entrenar"><Cpu size={16} /></button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </Card>

            {selectedFile && (
                <div className="mt-4 animate-slide-up">
                    <div className="alert alert-light border shadow-sm d-flex align-items-center justify-content-between">
                         <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary bg-opacity-10 p-2 rounded-circle text-primary">
                                {activeZone === 'raw' ? <RefreshCw size={20} /> : <Cpu size={20} />}
                            </div>
                            <div>
                                <span className="fw-bold d-block">
                                    {activeZone === 'raw' ? 'Acción Requerida' : 'Modelo IA'}
                                </span>
                                <span className="small text-muted">
                                    Archivo: <strong>{selectedFile.name}</strong>
                                </span>
                            </div>
                         </div>
                         <div className="d-flex gap-2">
                            <button className="btn btn-outline-secondary btn-sm" onClick={() => setSelectedFile(null)}>Cerrar</button>
                            <button className={`btn btn-sm ${activeZone === 'raw' ? 'btn-primary' : 'btn-success'} d-flex align-items-center gap-2`}>
                                {activeZone === 'raw' ? (
                                    <>Preprocesar Datos <ArrowRight size={16} /></>
                                ) : (
                                    <>Configurar Modelo <ArrowRight size={16} /></>
                                )}
                            </button>
                         </div>
                    </div>
                </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .hover-lift:hover { transform: translateY(-2px); transition: all 0.2s; }
        .hover-bg-light:hover { background-color: #f8f9fa !important; }
        .spin-animation { animation: spin 2s linear infinite; }
        .animate-slide-up { animation: slideUp 0.3s ease-out; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .ring-1 { box-shadow: 0 0 0 1px var(--bs-primary); }
      `}</style>
    </div>
  );
}