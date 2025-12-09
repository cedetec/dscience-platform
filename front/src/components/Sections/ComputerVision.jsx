import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Activity, 
  Eye, 
  Scan, 
  Image as ImageIcon, 
  UploadCloud,
  CheckCircle, 
  AlertTriangle,
  Maximize2,
  Aperture,
  FileDigit,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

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
    light: { bg: '#f8f9fa', text: '#6c757d' },
    teal: { bg: '#f0fdfa', text: '#0d9488' }, // Teal theme
    success: { bg: '#dcfce7', text: '#15803d' },
    danger: { bg: '#fee2e2', text: '#b91c1c' },
    warning: { bg: '#fff7ed', text: '#c2410c' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---
const VISION_MODELS = [
  { id: 'resnet_chest', name: 'ResNet50 Chest X-Ray v2', type: 'Classification', classes: ['Normal', 'Neumonía', 'COVID-19'] },
  { id: 'eff_retina', name: 'EfficientNet Retina v1.4', type: 'Detection', classes: ['Sano', 'Retinopatía Leve', 'Retinopatía Severa'] },
  { id: 'derm_melanoma', name: 'DermoScan Melanoma Pro', type: 'Segmentation', classes: ['Benigno', 'Maligno'] },
];

const EXAMPLE_IMAGES = [
  { id: 1, title: 'Tórax - Caso Normal', src: 'https://placehold.co/600x400/1e293b/FFF?text=X-Ray+Normal', label: 'Normal', heatmap: null },
  { id: 2, title: 'Tórax - Neumonía Viral', src: 'https://placehold.co/600x400/1e293b/FFF?text=X-Ray+Pathology', label: 'Neumonía', heatmap: { x: '60%', y: '40%', color: 'rgba(239, 68, 68, 0.4)' } },
  { id: 3, title: 'Fondo de Ojo - Retinopatía', src: 'https://placehold.co/600x400/3f1808/FFF?text=Retina+Scan', label: 'Retinopatía Severa', heatmap: { x: '45%', y: '55%', color: 'rgba(234, 179, 8, 0.4)' } },
];

export default function App() {
  // Estado Inputs
  const [selectedModel, setSelectedModel] = useState(VISION_MODELS[0].id);
  const [currentImage, setCurrentImage] = useState(null);
  const [threshold, setThreshold] = useState(75); // % Confianza mínima
  const [showHeatmap, setShowHeatmap] = useState(true);
  
  // Estado Resultados
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageSelect = (img) => {
    setCurrentImage(img);
    setResult(null);
  };

  const handleAnalyze = () => {
    if (!currentImage) return;
    setIsAnalyzing(true);
    setResult(null);

    setTimeout(() => {
      // Simular resultado basado en la etiqueta de la imagen de ejemplo
      const isPathology = currentImage.label !== 'Normal' && currentImage.label !== 'Sano' && currentImage.label !== 'Benigno';
      
      // Generar probabilidades dummy
      const probs = [
        { name: 'Normal', prob: isPathology ? 10 : 85, fill: '#10b981' },
        { name: 'Patología', prob: isPathology ? 88 : 12, fill: '#ef4444' },
        { name: 'Incerto', prob: 2, fill: '#94a3b8' }
      ];

      setResult({
        prediction: currentImage.label,
        confidence: isPathology ? 88 + Math.random() * 10 : 92 + Math.random() * 5,
        probabilities: probs,
        inferenceTime: '210ms',
        severity: isPathology ? 'Alta' : 'Baja',
        attentionMap: currentImage.heatmap // Coordenadas del "foco" de la IA
      });
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-teal bg-opacity-10 p-2 rounded-3 text-teal" style={{ color: '#0d9488', backgroundColor: '#f0fdfa' }}>
                 <Eye size={28} />
              </div>
              Laboratorio de Diagnóstico (Visión)
            </h1>
            <p className="text-muted ms-1 mb-0">Análisis de imágenes médicas asistido por Inteligencia Artificial.</p>
          </div>
          <div className="d-flex gap-2">
             <div className="d-flex align-items-center gap-2 px-3 py-2 bg-white rounded-pill border shadow-sm">
                <Zap size={16} className="text-warning" fill="currentColor" />
                <span className="small fw-bold text-muted">GPU Cluster: Activo</span>
             </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONTROLES */}
          <div className="col-lg-4 col-xl-3">
             <div className="d-flex flex-column gap-4">
                
                {/* Configuración Modelo */}
                <Card className="border-0 bg-white shadow-sm">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{color: '#0d9488'}}>
                        <Settings size={18} /> Configuración
                    </h6>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">Modelo Activo</label>
                        <select 
                            className="form-select border-light bg-light fw-medium text-dark"
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                        >
                            {VISION_MODELS.map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                            <span>Umbral de Confianza</span>
                            <span className="text-dark">{threshold}%</span>
                        </label>
                        <input 
                            type="range" className="form-range" 
                            min="50" max="99" 
                            value={threshold} 
                            onChange={(e) => setThreshold(Number(e.target.value))} 
                            style={{accentColor: '#0d9488'}} 
                        />
                    </div>
                </Card>

                {/* Selección de Imagen */}
                <Card className="h-100">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                        <ImageIcon size={18} className="text-secondary" /> Entrada de Imagen
                    </h6>

                    {/* Dropzone Simulado */}
                    <div className="border-2 border-dashed rounded-3 p-4 text-center bg-light mb-4 cursor-pointer hover-bg-white transition-all">
                        <UploadCloud size={32} className="text-muted mb-2" />
                        <p className="small text-muted mb-0 fw-medium">Arrastra una radiografía o haz clic para subir</p>
                    </div>

                    <div className="mb-2">
                        <p className="small text-muted fw-bold text-uppercase mb-2">O carga un ejemplo:</p>
                        <div className="d-flex flex-column gap-2">
                            {EXAMPLE_IMAGES.map(img => (
                                <button 
                                    key={img.id}
                                    onClick={() => handleImageSelect(img)}
                                    className={`btn btn-sm text-start d-flex align-items-center gap-2 ${currentImage?.id === img.id ? 'btn-teal text-white' : 'btn-outline-light text-dark border-light bg-white'}`}
                                    style={currentImage?.id === img.id ? {backgroundColor: '#0d9488', borderColor: '#0d9488'} : {}}
                                >
                                    <FileDigit size={14} /> {img.title}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-auto pt-3 border-top">
                        <button 
                            onClick={handleAnalyze}
                            disabled={!currentImage || isAnalyzing}
                            className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white border-0"
                            style={{ backgroundColor: '#0d9488' }}
                        >
                            {isAnalyzing ? (
                                <Scan className="spin-animation" size={18} />
                            ) : (
                                <Aperture size={18} />
                            )}
                            {isAnalyzing ? 'Procesando...' : 'Analizar Imagen'}
                        </button>
                    </div>
                </Card>
             </div>
          </div>

          {/* COLUMNA DERECHA: VISOR Y RESULTADOS */}
          <div className="col-lg-8 col-xl-9">
            
            {/* Si no hay imagen seleccionada */}
            {!currentImage ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white opacity-75">
                    <div className="bg-light p-4 rounded-circle mb-4" style={{color: '#0d9488'}}>
                        <Scan size={64} className="opacity-25" />
                    </div>
                    <h4 className="fw-bold text-secondary">Sin imagen activa</h4>
                    <p className="text-muted max-w-md mx-auto">Selecciona una imagen de la galería o sube un archivo DICOM/JPG para comenzar el diagnóstico.</p>
                </div>
            ) : (
                <div className="row g-4 animate-fade-in">
                    
                    {/* VISOR PRINCIPAL */}
                    <div className="col-lg-8">
                        <Card className="p-0 overflow-hidden bg-dark position-relative" style={{minHeight: '500px'}}>
                            {/* Toolbar del Visor */}
                            <div className="position-absolute top-0 start-0 w-100 p-3 d-flex justify-content-between align-items-center z-2" style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)'}}>
                                <span className="text-white small fw-bold bg-black bg-opacity-50 px-2 py-1 rounded">{currentImage.title}</span>
                                <div className="d-flex gap-2">
                                    <button 
                                        className={`btn btn-sm btn-dark bg-opacity-50 border-0 ${showHeatmap ? 'text-teal' : 'text-white'}`}
                                        onClick={() => setShowHeatmap(!showHeatmap)}
                                        title="Alternar Heatmap AI"
                                        disabled={!result?.attentionMap}
                                    >
                                        <Activity size={16} /> IA Layer
                                    </button>
                                    <button className="btn btn-sm btn-dark bg-opacity-50 border-0 text-white"><Maximize2 size={16} /></button>
                                </div>
                            </div>

                            {/* Imagen */}
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center position-relative bg-black" style={{minHeight: '500px'}}>
                                <img 
                                    src={currentImage.src} 
                                    alt="Medical Scan" 
                                    className="img-fluid" 
                                    style={{maxHeight: '500px', opacity: isAnalyzing ? 0.5 : 1}}
                                />
                                
                                {/* Overlay de Escaneo (Animación) */}
                                {isAnalyzing && (
                                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center">
                                        <div className="scan-line w-100 position-absolute" style={{height: '2px', background: '#0d9488', boxShadow: '0 0 10px #0d9488'}}></div>
                                        <div className="text-teal fw-bold bg-black bg-opacity-75 px-3 py-1 rounded mt-4">Analizando patrones...</div>
                                    </div>
                                )}

                                {/* Heatmap Overlay (Simulado) */}
                                {result && result.attentionMap && showHeatmap && (
                                    <div 
                                        className="position-absolute rounded-circle animate-pulse"
                                        style={{
                                            left: result.attentionMap.x, 
                                            top: result.attentionMap.y, 
                                            width: '100px', 
                                            height: '100px',
                                            background: `radial-gradient(circle, ${result.attentionMap.color} 0%, transparent 70%)`,
                                            transform: 'translate(-50%, -50%)',
                                            pointerEvents: 'none'
                                        }}
                                    ></div>
                                )}
                            </div>
                        </Card>
                    </div>

                    {/* PANEL DE RESULTADOS */}
                    <div className="col-lg-4">
                        <div className="d-flex flex-column gap-3 h-100">
                            
                            {/* Diagnóstico Principal */}
                            <Card className={`text-center py-4 ${!result ? 'opacity-50' : ''}`}>
                                {result ? (
                                    <>
                                        <h6 className="text-uppercase text-muted small fw-bold mb-2">Predicción del Modelo</h6>
                                        <h2 className={`fw-bold mb-1 ${result.prediction === 'Normal' || result.prediction === 'Benigno' || result.prediction === 'Sano' ? 'text-success' : 'text-danger'}`}>
                                            {result.prediction}
                                        </h2>
                                        <div className="d-flex justify-content-center align-items-center gap-2 mt-2">
                                            <Badge type={result.prediction === 'Normal' ? 'success' : 'danger'}>
                                                {(result.confidence).toFixed(1)}% Confianza
                                            </Badge>
                                        </div>
                                    </>
                                ) : (
                                    <div className="py-3">
                                        <Activity className="text-muted mb-2 opacity-25" size={32} />
                                        <p className="text-muted small mb-0">Esperando resultados...</p>
                                    </div>
                                )}
                            </Card>

                            {/* Probabilidades */}
                            <Card className={`flex-grow-1 ${!result ? 'opacity-50' : ''}`}>
                                <h6 className="fw-bold mb-3 small text-muted">Distribución de Clases</h6>
                                {result ? (
                                    <div style={{ width: '100%', height: 200 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={result.probabilities} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                                                <XAxis type="number" hide />
                                                <YAxis type="category" dataKey="name" width={70} tick={{fontSize: 11}} />
                                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                                <Bar dataKey="prob" radius={[0, 4, 4, 0]} barSize={15}>
                                                    {result.probabilities.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="h-100 d-flex align-items-center justify-content-center">
                                        <span className="text-muted small">--</span>
                                    </div>
                                )}
                            </Card>

                            {/* Info Adicional */}
                            <Card className="bg-dark text-white border-0">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <span className="d-block small opacity-50 text-uppercase fw-bold">Tiempo de Inferencia</span>
                                        <span className="fw-mono text-teal">{result ? result.inferenceTime : '-- ms'}</span>
                                    </div>
                                    {result && result.prediction !== 'Normal' && (
                                        <div className="d-flex align-items-center gap-2 text-warning small">
                                            <AlertTriangle size={16} />
                                            <span>Revisión humana requerida</span>
                                        </div>
                                    )}
                                </div>
                            </Card>

                        </div>
                    </div>

                </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        .scan-line { animation: scan 2s linear infinite; }
        .animate-pulse { animation: pulse 2s infinite; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes scan { 
            0% { top: 0%; opacity: 0; } 
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; } 
        }
        @keyframes pulse {
            0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.7; }
            50% { transform: translate(-50%, -50%) scale(1.05); opacity: 0.4; }
            100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.7; }
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        
        .text-teal { color: #0d9488 !important; }
      `}</style>
    </div>
  );
}