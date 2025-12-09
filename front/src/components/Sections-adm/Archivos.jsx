import React, { useState } from 'react';
import { 
  Folder, 
  FileText, 
  FileSpreadsheet, 
  FileJson,
  Image as ImageIcon,
  MoreVertical, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Play, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  HardDrive,
  Database,
  ArrowRight,
  Archive,
  RefreshCw,
  Cpu
} from 'lucide-react';

// --- Componentes UI ---

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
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

// --- Datos Simulados ---

const MOCK_FILES = [
  // --- RAW (NO PROCESADOS) ---
  { id: 1, name: 'ingresos_urgencias_2024_S1.csv', size: '4.2 MB', date: 'Hace 2 horas', type: 'csv', zone: 'raw', status: 'pending' },
  { id: 2, name: 'notas_clinicas_lote_88.json', size: '12.5 MB', date: 'Hace 5 horas', type: 'json', zone: 'raw', status: 'error' },
  { id: 3, name: 'imagenes_dermato_batch01.zip', size: '1.8 GB', date: 'Ayer', type: 'zip', zone: 'raw', status: 'pending' },
  { id: 4, name: 'export_sistema_antiguo.xlsx', size: '890 KB', date: 'Ayer', type: 'xlsx', zone: 'raw', status: 'processing' },
  
  // --- PROCESSED (LISTOS) ---
  { id: 101, name: 'dataset_entrenamiento_v2.parquet', size: '2.1 MB', date: 'Hoy, 10:30 AM', type: 'parquet', zone: 'processed', status: 'ready', origin: 'ingresos_urgencias_2024.csv' },
  { id: 102, name: 'features_pacientes_norm.csv', size: '3.5 MB', date: 'Ayer, 18:45 PM', type: 'csv', zone: 'processed', status: 'ready', origin: 'export_sistema_antiguo.xlsx' },
  { id: 103, name: 'vectores_nlp_embeddings.bin', size: '450 MB', date: '08 Oct 2024', type: 'bin', zone: 'processed', status: 'ready', origin: 'notas_clinicas.json' },
];

export default function App() {
  const [activeZone, setActiveZone] = useState('raw'); // 'raw' | 'processed'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  // Filtrar archivos
  const filteredFiles = MOCK_FILES.filter(f => 
    f.zone === activeZone && 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats por zona
  const stats = {
    raw: MOCK_FILES.filter(f => f.zone === 'raw').length,
    processed: MOCK_FILES.filter(f => f.zone === 'processed').length,
    storage: '2.4 GB'
  };

  const getIcon = (type) => {
    switch(type) {
      case 'csv': case 'xlsx': return <FileSpreadsheet size={20} className="text-success" />;
      case 'json': return <FileJson size={20} className="text-warning" />;
      case 'zip': case 'bin': case 'parquet': return <Database size={20} className="text-primary" />;
      case 'png': case 'jpg': return <ImageIcon size={20} className="text-info" />;
      default: return <FileText size={20} className="text-secondary" />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <Badge type="light"><Clock size={10} /> Pendiente</Badge>;
      case 'processing': return <Badge type="primary"><RefreshCw size={10} className="spin-animation" /> Procesando</Badge>;
      case 'ready': return <Badge type="success"><CheckCircle size={10} /> Listo para IA</Badge>;
      case 'error': return <Badge type="warning"><AlertCircle size={10} /> Revisar Formato</Badge>;
      default: return null;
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
            <p className="text-muted ms-1 mb-0">Explora, organiza y gestiona el ciclo de vida de los datos del sistema.</p>
          </div>
          
          <div className="d-flex gap-4 align-items-center">
             <div className="d-flex gap-3 text-end">
                <div>
                    <span className="d-block h5 fw-bold mb-0 text-dark">{stats.raw}</span>
                    <span className="text-muted small">Pendientes</span>
                </div>
                <div className="vr opacity-25"></div>
                <div>
                    <span className="d-block h5 fw-bold mb-0 text-dark">{stats.processed}</span>
                    <span className="text-muted small">Procesados</span>
                </div>
                <div className="vr opacity-25"></div>
                 <div>
                    <span className="d-block h5 fw-bold mb-0 text-dark">{stats.storage}</span>
                    <span className="text-muted small">Uso Total</span>
                </div>
             </div>
             <button className="btn btn-primary d-flex align-items-center gap-2">
                <RefreshCw size={18} /> Sincronizar
             </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* SIDEBAR DE ZONAS */}
          <div className="col-lg-3 col-xl-2">
             <div className="d-flex flex-column gap-3">
                <button 
                    onClick={() => setActiveZone('raw')}
                    className={`d-flex align-items-center justify-content-between p-3 rounded-3 border transition-all text-start ${activeZone === 'raw' ? 'bg-primary text-white border-primary shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                    <div className="d-flex align-items-center gap-3">
                        <Folder size={20} className={activeZone === 'raw' ? 'text-white' : 'text-primary'} />
                        <div>
                            <div className="fw-bold">Landing Zone</div>
                            <div className={`small ${activeZone === 'raw' ? 'text-white opacity-75' : 'text-muted'}`}>No procesados</div>
                        </div>
                    </div>
                    {stats.raw > 0 && (
                        <span className={`badge rounded-pill ${activeZone === 'raw' ? 'bg-white text-primary' : 'bg-light text-dark'}`}>{stats.raw}</span>
                    )}
                </button>

                <button 
                    onClick={() => setActiveZone('processed')}
                    className={`d-flex align-items-center justify-content-between p-3 rounded-3 border transition-all text-start ${activeZone === 'processed' ? 'bg-success text-white border-success shadow' : 'bg-white text-dark border-0 shadow-sm hover-lift'}`}
                >
                     <div className="d-flex align-items-center gap-3">
                        <Database size={20} className={activeZone === 'processed' ? 'text-white' : 'text-success'} />
                        <div>
                            <div className="fw-bold">Curated Zone</div>
                            <div className={`small ${activeZone === 'processed' ? 'text-white opacity-75' : 'text-muted'}`}>Listos para ML</div>
                        </div>
                    </div>
                    <span className={`badge rounded-pill ${activeZone === 'processed' ? 'bg-white text-success' : 'bg-light text-dark'}`}>{stats.processed}</span>
                </button>

                <div className="mt-4 pt-4 border-top">
                    <button className="btn btn-link text-muted text-decoration-none d-flex align-items-center gap-3 w-100 px-3 hover-dark">
                        <Archive size={18} /> Archivo Histórico
                    </button>
                    <button className="btn btn-link text-muted text-decoration-none d-flex align-items-center gap-3 w-100 px-3 hover-dark mt-2">
                        <Trash2 size={18} /> Papelera
                    </button>
                </div>
             </div>
          </div>

          {/* LISTA DE ARCHIVOS */}
          <div className="col-lg-9 col-xl-10">
            <Card className="h-100">
                {/* Toolbar */}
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
                        <button className="btn btn-outline-secondary d-flex align-items-center gap-2">
                            <Filter size={16} /> <span className="d-none d-md-inline">Filtros</span>
                        </button>
                    </div>
                </div>

                {/* File Grid/List */}
                {filteredFiles.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <Folder size={48} className="mb-3 opacity-25" />
                        <p>No se encontraron archivos en esta zona.</p>
                    </div>
                ) : (
                    <div className="d-flex flex-column gap-2">
                        {/* Header de la lista (opcional, estilo tabla) */}
                        <div className="d-flex px-3 py-2 text-muted small fw-bold text-uppercase border-bottom mb-1">
                            <div style={{width: '40%'}}>Nombre</div>
                            <div style={{width: '15%'}}>Estado</div>
                            <div style={{width: '15%'}}>Tamaño</div>
                            <div style={{width: '20%'}}>Fecha</div>
                            <div style={{width: '10%'}} className="text-end">Acciones</div>
                        </div>

                        {filteredFiles.map((file) => (
                            <div 
                                key={file.id} 
                                onClick={() => setSelectedFile(file)}
                                className={`d-flex align-items-center px-3 py-3 rounded-3 border bg-white transition-all cursor-pointer ${selectedFile?.id === file.id ? 'border-primary ring-1 shadow-sm' : 'border-light hover-bg-light'}`}
                            >
                                {/* Name & Icon */}
                                <div className="d-flex align-items-center gap-3" style={{width: '40%'}}>
                                    <div className="p-2 rounded bg-light border">
                                        {getIcon(file.type)}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="fw-bold text-dark text-truncate">{file.name}</div>
                                        {file.origin && <div className="text-muted small text-truncate" style={{fontSize: '0.75rem'}}>Origen: {file.origin}</div>}
                                    </div>
                                </div>

                                {/* Status */}
                                <div style={{width: '15%'}}>
                                    {getStatusBadge(file.status)}
                                </div>

                                {/* Size */}
                                <div className="text-muted small" style={{width: '15%'}}>
                                    {file.size}
                                </div>

                                {/* Date */}
                                <div className="text-muted small" style={{width: '20%'}}>
                                    {file.date}
                                </div>

                                {/* Actions */}
                                <div style={{width: '10%'}} className="d-flex justify-content-end gap-2">
                                    {activeZone === 'raw' ? (
                                        <>
                                            <button className="btn btn-sm btn-light text-primary" title="Procesar ahora">
                                                <RefreshCw size={16} />
                                            </button>
                                            <button className="btn btn-sm btn-light text-secondary" title="Más opciones">
                                                <MoreVertical size={16} />
                                            </button>
                                        </>
                                    ) : (
                                         <>
                                            <button className="btn btn-sm btn-light text-success" title="Entrenar Modelo">
                                                <Cpu size={16} />
                                            </button>
                                            <button className="btn btn-sm btn-light text-secondary" title="Descargar">
                                                <Download size={16} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Preview Panel (Condicional si hay selección) */}
            {selectedFile && (
                <div className="mt-4 animate-slide-up">
                    <div className="alert alert-light border shadow-sm d-flex align-items-center justify-content-between">
                         <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary bg-opacity-10 p-2 rounded-circle text-primary">
                                {activeZone === 'raw' ? <RefreshCw size={20} /> : <Cpu size={20} />}
                            </div>
                            <div>
                                <span className="fw-bold d-block">
                                    {activeZone === 'raw' ? '¿Deseas limpiar este archivo?' : '¿Usar para entrenamiento?'}
                                </span>
                                <span className="small text-muted">
                                    Archivo seleccionado: <strong>{selectedFile.name}</strong>
                                </span>
                            </div>
                         </div>
                         <div className="d-flex gap-2">
                            <button className="btn btn-outline-secondary btn-sm" onClick={() => setSelectedFile(null)}>Cancelar</button>
                            <button className={`btn btn-sm ${activeZone === 'raw' ? 'btn-primary' : 'btn-success'} d-flex align-items-center gap-2`}>
                                {activeZone === 'raw' ? (
                                    <>Ir a Preprocesamiento <ArrowRight size={16} /></>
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
        .hover-dark:hover { color: #212529 !important; background-color: #e9ecef; border-radius: 4px; }
        .spin-animation { animation: spin 2s linear infinite; }
        .animate-slide-up { animation: slideUp 0.3s ease-out; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .ring-1 { box-shadow: 0 0 0 1px var(--bs-primary); }
      `}</style>
    </div>
  );
}