import React, { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { uploadFileService } from "../../services/ingestaService"; 

import { 
  UploadCloud, 
  FileSpreadsheet, 
  FileText, 
  Table as TableIcon, 
  CheckCircle, 
  AlertCircle, 
  Database,
  File,
  Image as ImageIcon,
  X,
  BarChart2,
  HardDrive
} from 'lucide-react';

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
  </div>
);

const Badge = ({ children, type = "light" }) => {
  const styles = {
    light: { bg: '#f8f9fa', text: '#6c757d' },
    primary: { bg: '#e0e7ff', text: '#4338ca' },
    success: { bg: '#dcfce7', text: '#15803d' },
    warning: { bg: '#fef3c7', text: '#b45309' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-3 py-2" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

const ALLOWED = [".csv", ".txt", ".pdf", ".png", ".jpg", ".jpeg", ".xlsx"];
const MAX_MB = 10;
const MAX_PREVIEW_ROWS = 100;

function Ingesta() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [csvData, setCsvData] = useState(null);
  const [txtContent, setTxtContent] = useState(null); // Estado para contenido de texto
  const [dragOver, setDragOver] = useState(false);
  const [totalRows, setTotalRows] = useState(null);

  // Estados para la carga
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  const inputRef = useRef(null);
  const acceptAttr = useMemo(() => ALLOWED.join(","), []);

  // --- Lógica de Archivos ---
  const isAllowed = (file) => {
    const name = file.name.toLowerCase();
    const extOk = ALLOWED.some((ext) => name.endsWith(ext));
    const sizeOk = file.size <= MAX_MB * 1024 * 1024;
    return extOk && sizeOk;
  };

  const normalize = (incoming) => {
    const map = new Map();
    [...files, ...incoming].forEach((f) => {
      const key = `${f.name}##${f.size}`;
      if (!map.has(key)) map.set(key, f);
    });
    return [...map.values()];
  };

  const handleAddFiles = (fileList) => {
    const incoming = Array.from(fileList).filter(isAllowed);
    if (incoming.length === 0) {
      alert(`Archivo no soportado o > ${MAX_MB}MB. Permitidos: ${ALLOWED.join(" ")}`);
      return;
    }
    const merged = normalize(incoming);
    setFiles(merged);
    if (!selectedFile && merged.length) {
      handleSelectFile(merged[0]);
    }
    setUploadStatus(null);
  };

  const handleFileChange = (e) => handleAddFiles(e.target.files);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleAddFiles(e.dataTransfer.files);
  };

  const handleRemoveFile = (file, e) => {
    e.stopPropagation();
    const updated = files.filter((f) => f !== file);
    setFiles(updated);
    if (selectedFile === file) {
      setSelectedFile(updated[0] || null);
      setTxtContent(null); 
    }
  };

  // --- Lógica de Envío al Backend ---
  const handleUploadFiles = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const uploadPromises = files.map(file => uploadFileService(file));
      const results = await Promise.all(uploadPromises);

      setUploadStatus({
        type: 'success',
        msg: `¡Éxito! Se han procesado ${results.length} documento(s) correctamente.`
      });

    } catch (error) {
      setUploadStatus({
        type: 'error',
        msg: `Error en la operación: ${error.message}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  // --- Lógica de Previsualización ---
  const handleSelectFile = (file) => {
    setSelectedFile(file);
    
    // Resetear estados de contenido
    setCsvData(null);
    setTotalRows(null);
    setTxtContent(null);

    const isCsv = file.type.includes("csv") || file.name.toLowerCase().endsWith(".csv");
    const isTxt = file.type.includes("text") || file.name.toLowerCase().endsWith(".txt");
    
    if (isCsv) {
      Papa.parse(file, {
        header: true,
        preview: MAX_PREVIEW_ROWS,
        skipEmptyLines: true,
        complete: (result) => {
          setCsvData({
            rows: result.data,
            columns: result.meta.fields || [],
          });
        },
        error: () => setCsvData(null),
      });

      let count = 0;
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        worker: true,
        step: () => { count++; },
        complete: () => setTotalRows(count),
      });
    } else if (isTxt) {
      // Leer archivo de texto sin descargar
      const reader = new FileReader();
      reader.onload = (e) => {
        setTxtContent(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const formatSize = (bytes) =>
    bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  const getFileIcon = (file) => {
    const name = file.name.toLowerCase();
    if (name.endsWith('.csv') || name.endsWith('.xlsx')) return <FileSpreadsheet size={20} className="text-success" />;
    if (name.endsWith('.pdf')) return <FileText size={20} className="text-danger" />;
    if (name.match(/\.(jpg|jpeg|png)$/)) return <ImageIcon size={20} className="text-primary" />;
    return <File size={20} className="text-secondary" />;
  };

  const renderPreview = () => {
    if (!selectedFile) {
      return (
        <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white" style={{ minHeight: '400px', borderColor: '#e2e8f0' }}>
            <div className="bg-light p-4 rounded-circle mb-4">
                <TableIcon size={64} className="text-muted opacity-50" />
            </div>
            <h4 className="fw-bold text-dark">Esperando Datos</h4>
            <p className="text-muted max-w-md mx-auto">Selecciona un archivo del panel izquierdo para previsualizar su contenido y estructura.</p>
        </div>
      );
    }

    const isImg = selectedFile.type.startsWith("image/");
    const isPdf = selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf");
    const isCsv = selectedFile.type.includes("csv") || selectedFile.name.toLowerCase().endsWith(".csv");
    const isTxt = selectedFile.type.includes("text") || selectedFile.name.toLowerCase().endsWith(".txt");

    const renderStats = () => {
      if (!isCsv || !csvData) return null;
      return (
        <div className="row g-4 mb-4">
            <div className="col-md-8">
                <Card className="h-100 py-3">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <BarChart2 size={18} className="text-primary" />
                            Resumen del Archivo
                        </h6>
                        <Badge type="success">Analizado</Badge>
                    </div>
                    <div className="row g-0">
                        <div className="col-4 border-end px-3">
                            <div className="d-flex flex-column">
                                <span className="text-muted small text-uppercase fw-bold" style={{fontSize: '0.7rem'}}>Total Filas</span>
                                <span className="h3 fw-bold text-dark mb-0">
                                  {typeof totalRows === "number" ? totalRows.toLocaleString() : "..."}
                                </span>
                            </div>
                        </div>
                        <div className="col-4 border-end px-3">
                            <div className="d-flex flex-column">
                                <span className="text-muted small text-uppercase fw-bold" style={{fontSize: '0.7rem'}}>Columnas</span>
                                <span className="h3 fw-bold text-dark mb-0">{csvData.columns.length}</span>
                            </div>
                        </div>
                        <div className="col-4 px-3">
                            <div className="d-flex flex-column">
                                <span className="text-muted small text-uppercase fw-bold" style={{fontSize: '0.7rem'}}>Tamaño</span>
                                <span className="h3 fw-bold text-dark mb-0">{formatSize(selectedFile.size)}</span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
            <div className="col-md-4">
                 <Card className="h-100 bg-dark text-white d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)' }}>
                    <div className="text-center">
                        <Database className="mb-2 opacity-75" size={24} />
                        <h6 className="mb-0">Ready for Ingestion</h6>
                        <small className="opacity-50">Validación completada</small>
                    </div>
                </Card>
            </div>
        </div>
      );
    };

    let content = null;
    if (isImg) {
      content = (
        <div className="d-flex justify-content-center bg-light rounded p-4 border">
            <img src={URL.createObjectURL(selectedFile)} alt="preview" className="img-fluid rounded shadow-sm" style={{ maxHeight: 600, objectFit: "contain" }} />
        </div>
      );
    } else if (isPdf) {
      // Uso de IFRAME para evitar descarga automática
      content = (
        <iframe 
            src={URL.createObjectURL(selectedFile) + "#toolbar=0"} 
            title="Vista Previa PDF"
            width="100%" 
            height="600px" 
            className="border rounded bg-light" 
        />
      );
    } else if (isCsv && csvData) {
      content = (
        <div className="table-responsive rounded-3 border bg-white" style={{maxHeight: '600px'}}>
            <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.9rem' }}>
              <thead className="bg-light sticky-top" style={{zIndex: 1}}>
                <tr>
                  {csvData.columns.map((col, i) => (
                    <th key={i} className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {csvData.rows.map((row, i) => (
                  <tr key={i}>
                    {csvData.columns.map((col, j) => (
                      <td key={j} className="px-3 border-bottom-0 text-truncate" style={{maxWidth: '200px'}} title={row[col]}>{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
      );
    } else if (isTxt) {
      // Renderizado de texto desde memoria
      content = (
        <div className="border rounded bg-white p-3 font-monospace overflow-auto text-dark" style={{ maxHeight: '400px', whiteSpace: 'pre-wrap' }}>
          {txtContent || "Cargando contenido..."}
        </div>
      );
    } else {
      content = <div className="alert alert-warning">No se puede previsualizar este tipo de archivo.</div>;
    }

    return (
        <div className="animate-fade-in">
            {renderStats()}
            <Card className="flex-grow-1">
                 <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h5 className="fw-bold text-dark mb-1">{selectedFile.name}</h5>
                        {isCsv && <p className="text-muted small mb-0">Mostrando primeras {MAX_PREVIEW_ROWS} filas</p>}
                    </div>
                </div>
                {content}
            </Card>
        </div>
    );
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-5">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-3 mb-1">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                <Database size={28} />
              </div>
              Ingesta de Datos
            </h1>
            <p className="text-muted ms-1 mb-0">Panel de Administrador: Centralización de fuentes de datos.</p>
          </div>
        </div>

        {/* FEEDBACK DE CARGA */}
        {uploadStatus && (
            <div className={`alert ${uploadStatus.type === 'success' ? 'alert-success' : 'alert-danger'} mb-4 shadow-sm d-flex align-items-center`}>
                {uploadStatus.type === 'success' ? <CheckCircle size={24} className="me-3"/> : <AlertCircle size={24} className="me-3"/>}
                <div>
                    <h6 className="fw-bold mb-0">{uploadStatus.type === 'success' ? 'Operación Exitosa' : 'Error'}</h6>
                    <small>{uploadStatus.msg}</small>
                </div>
            </div>
        )}

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONTROL DE ARCHIVOS */}
          <div className="col-lg-4 col-xl-3">
            <div className="d-flex flex-column gap-4">
              <Card>
                <h6 className="fw-bold mb-4 d-flex align-items-center gap-2">
                  <HardDrive size={18} className="text-primary" />
                  Origen de Datos
                </h6>

                <div
                  className={`upload-zone text-center p-4 rounded-4 border-2 border-dashed transition-all mb-4 position-relative ${dragOver ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary border-opacity-25 bg-light'}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                >
                    <input ref={inputRef} type="file" multiple accept={acceptAttr} onChange={handleFileChange} className="d-none" />
                    <div className="mb-3">
                        <div className="bg-white p-3 rounded-circle shadow-sm d-inline-block">
                            <UploadCloud size={32} className="text-primary" />
                        </div>
                    </div>
                    <h6 className="fw-bold text-dark mb-1">Arrastra tus archivos aquí</h6>
                    <p className="text-muted small mb-3">o haz clic para explorar</p>
                    <div className="d-flex justify-content-center gap-2 flex-wrap">
                        {ALLOWED.map(ext => (
                            <span key={ext} className="badge bg-white text-secondary border fw-normal py-1 px-2" style={{fontSize: '0.65rem'}}>{ext}</span>
                        ))}
                    </div>
                </div>

                <div className="d-flex flex-column gap-2 mb-4">
                    {files.length === 0 && <div className="text-center text-muted py-4 small">No hay archivos en cola</div>}
                    {files.map((file) => {
                        const active = file === selectedFile;
                        return (
                            <div 
                                key={`${file.name}-${file.size}`} 
                                onClick={() => handleSelectFile(file)}
                                className={`d-flex align-items-center gap-3 p-3 border rounded-3 shadow-sm position-relative overflow-hidden cursor-pointer transition-all ${active ? 'border-primary bg-primary bg-opacity-5 ring-1 ring-primary' : 'bg-white border-light hover-border-secondary'}`}
                            >
                                <div className={`p-2 rounded-2 ${active ? 'bg-white' : 'bg-light'}`}>
                                    {getFileIcon(file)}
                                </div>
                                <div className="flex-grow-1 min-w-0">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <p className="mb-0 fw-bold text-truncate small text-dark" title={file.name}>{file.name}</p>
                                        <button onClick={(e) => handleRemoveFile(file, e)} className="btn btn-link p-0 text-muted hover-danger">
                                            <X size={14} />
                                        </button>
                                    </div>
                                    <span className="text-muted" style={{fontSize: '0.7rem'}}>{formatSize(file.size)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <button 
                    disabled={files.length === 0 || isUploading}
                    onClick={handleUploadFiles}
                    className="btn btn-primary w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2"
                >
                    {isUploading ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          Ingestando...
                        </>
                    ) : (
                        <>
                          <Database size={18} /> Iniciar Ingesta
                        </>
                    )}
                </button>
              </Card>

              <Card className="bg-primary bg-opacity-10 border-primary border-opacity-10">
                 <div className="d-flex gap-3">
                    <AlertCircle className="text-primary flex-shrink-0" size={24} />
                    <div>
                        <h6 className="fw-bold text-primary mb-1">Nota de Administrador</h6>
                        <p className="small text-muted mb-0" style={{lineHeight: '1.4'}}>
                            Los datos ingestados estarán disponibles inmediatamente para los investigadores en los módulos de Clustering y Clasificación.
                        </p>
                    </div>
                 </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA: PREVISUALIZACIÓN */}
          <div className="col-lg-8 col-xl-9">
            {renderPreview()}
          </div>

        </div>
      </div>
      <style>{`
        .hover-danger:hover { color: #dc3545 !important; }
        .hover-border-secondary:hover { border-color: #adb5bd !important; }
        .animate-fade-in { animation: fadeIn 0.4s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .table-responsive::-webkit-scrollbar { width: 6px; height: 6px; }
        .table-responsive::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .table-responsive::-webkit-scrollbar-track { background: #f1f5f9; }
      `}</style>
    </div>
  );
}

export default Ingesta;