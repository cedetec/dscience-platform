import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Save, 
  Upload, 
  Settings, 
  Activity, 
  Database, 
  TrendingUp, // Icono para mejora/optimización
  CheckCircle,
  Zap, // Icono principal para Optimización
  RefreshCw,
  FileText,
  LayoutGrid, // Icono para recursos/camas
  Sliders, // Icono para variables/restricciones
  AlertTriangle
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";
const OPTIMIZE_API = process.env.OPTIMIZE_API_URL || "http://localhost:8009/api/optimize-stream";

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

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`}>
    <div className="card-body">
      {children}
    </div>
  </div>
);

const Badge = ({ children, type = "secondary" }) => {
  const bgClass = {
    secondary: "bg-secondary",
    success: "bg-success",
    primary: "bg-primary",
    warning: "bg-warning text-dark",
    slate: "bg-slate text-white" // Custom badge gris
  };
  return (
    <span className={`badge ${bgClass[type]} rounded-pill`} style={type === 'slate' ? { backgroundColor: '#475569' } : {}}>
      {children}
    </span>
  );
};

// --- Datos Simulados para Optimización ---

const AVAILABLE_DATASETS = [
  { id: 'camas_restricciones', name: 'restricciones_camas_uci.json', rows: 120, size: '0.4 MB', type: 'Constraints' },
  { id: 'personal_turnos', name: 'disponibilidad_enfermeria.csv', rows: 450, size: '1.2 MB', type: 'Resources' },
  { id: 'costos_op', name: 'matriz_costos_operativos.csv', rows: 2500, size: '2.1 MB', type: 'Cost Matrix' },
];

const MODEL_TYPES = [
  { id: 'simplex', name: 'Programación Lineal (Simplex)', type: 'Exacto' },
  { id: 'genetic', name: 'Algoritmo Genético', type: 'Heurístico' },
  { id: 'sim_annealing', name: 'Simulated Annealing', type: 'Metaheurístico' },
  { id: 'pulp', name: 'PuLP Solver (CBC)', type: 'Open Source' },
];

export default function App() {
  // 1. ESTADO DE DATASETS (En lugar de la constante)
  const [datasets, setDatasets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Estado de Configuración
  const [selectedDataset, setSelectedDataset] = useState(AVAILABLE_DATASETS[0].id);
  const [modelType, setModelType] = useState('simplex');
  const [iterations, setIterations] = useState(1000);
  const [populationSize, setPopulationSize] = useState(50);
  
  // Estado de Ejecución
  const [status, setStatus] = useState('idle'); 
  const [progress, setProgress] = useState(0);
  const [optLogs, setOptLogs] = useState([]); // Logs de optimización
  const [currentStep, setCurrentStep] = useState('');
  
  // Estado de Resultados
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [comparisonData, setComparisonData] = useState([]);

  // Referencias
  const progressInterval = useRef(null);

  // 2. CARGAR Y FILTRAR DATASETS AL INICIO
  useEffect(() => {
      const fetchData = async () => {
        setLoadingData(true);
        try {
          const docs = await getDocumentosProce();
            
          // A. FILTRADO: Solo traemos los que sean de tipo 'clustering'
          const clusteringDocs = docs.filter(doc => doc.task_type === 'optimization');
    
          // B. MAPEO: Transformamos al formato visual
          const formatted = clusteringDocs.map(doc => ({
            id: doc.mongo_ref || doc._id || doc.id,
            name: doc.nombre_configuracion || "Sin nombre",
            rows: doc.rows || 'Unknown',
            targetColumn: doc.target_column || null,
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

  // Función para simular proceso de Optimización
  const startOptimization = async () => {
    if (!selectedDataset) return;
    
    setStatus('training'); // Estado: corriendo
    setProgress(0);
    setOptLogs([]);
    setFinalMetrics(null);
    setComparisonData([]);
    setCurrentStep('Iniciando motor de optimización...');

    try {
        const payload = {
            datasetId: selectedDataset,
            iterations: iterations
        };

        const response = await fetch(OPTIMIZE_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Error en el solver");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let loop = true;

        while(loop) {
            const { value, done } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n\n");

            for (const line of lines) {
                if (!line.startsWith("data: ")) continue;
                const jsonStr = line.replace("data: ", "").trim();
                if (!jsonStr) continue;

                try {
                    const data = JSON.parse(jsonStr);

                    if (data.status === 'solving') {
                        // Actualizar gráfico de convergencia y logs
                        if (data.objective) {
                            setOptLogs(prev => [...prev, {
                                iter: data.iter,
                                objective: data.objective,
                                constraints: data.constraints
                            }]);
                            setProgress(old => Math.min(old + 5, 95));
                        }
                        if (data.message) setCurrentStep(data.message);

                    } else if (data.status === 'completed') {
                        // DATOS REALES
                        setComparisonData(data.results.comparison_data);
                        setFinalMetrics(data.results.metrics);
                        
                        setStatus('completed');
                        setProgress(100);
                        loop = false;

                    } else if (data.status === 'error') {
                        throw new Error(data.message);
                    }
                } catch (e) { console.error(e); }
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
        
        {/* Header Específico para Optimización */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <Zap className="text-secondary" size={28} style={{ color: '#475569' }} fill="#cbd5e1" />
              Motor de Optimización (Solver)
            </h1>
            <p className="text-muted mt-1 mb-0">Asignación eficiente de recursos hospitalarios sujeto a restricciones operativas.</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white">
              <Settings size={16} />
              <span className="d-none d-sm-inline">Restricciones</span>
            </button>
            <button 
              disabled={status !== 'completed'}
              className={`btn d-flex align-items-center gap-2 text-white border-0 ${status === 'completed' ? '' : 'disabled'}`}
              style={{ backgroundColor: status === 'completed' ? '#475569' : '#cbd5e1' }}
            >
              <Save size={16} />
              Aplicar Solución
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4">
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Database style={{ color: '#475569' }} size={20} />
                  <h5 className="mb-0 fw-bold">1. Escenario de Entrada</h5>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Archivo de Parámetros</label>
                  
                  {/* --- INICIO LÓGICA DINÁMICA --- */}

                  {loadingData ? (
                      // A. ESTADO DE CARGA
                      <div className="text-center py-4 text-muted">
                          <RefreshCw className="spin-animation mb-2" />
                          <p className="small mb-0">Cargando escenarios...</p>
                      </div>
                  ) : datasets.length === 0 ? (
                      // B. ESTADO VACÍO
                      <div className="alert alert-secondary d-flex align-items-start gap-2 small p-3" style={{ backgroundColor: '#f1f5f9', borderColor: '#e2e8f0', color: '#475569' }}>
                          <AlertTriangle size={20} className="flex-shrink-0 mt-1" />
                          <div>
                              <strong>No hay escenarios disponibles.</strong>
                              <div className="mt-1">
                                  Para ejecutar una optimización, debes procesar un archivo seleccionando el modelo <b>"Optimización"</b>.
                              </div>
                          </div>
                      </div>
                  ) : (
                      // C. LISTA DE DATASETS
                      <div className="d-flex flex-column gap-2">
                        {datasets.map((ds) => (
                          <div 
                            key={ds.id}
                            onClick={() => status === 'training' && setSelectedDataset(ds.id)}
                            className={`p-3 rounded border d-flex align-items-center justify-content-between cursor-pointer ${
                              selectedDataset === ds.id 
                                ? 'bg-secondary bg-opacity-10' // Clase base bootstrap
                                : 'border-light bg-white'
                            } ${status !== 'training' ? 'opacity-50 pe-none' : ''}`}
                            style={{ 
                              // Estilos personalizados Slate/Gris (#475569)
                              borderColor: selectedDataset === ds.id ? '#475569' : '#dee2e6',
                              cursor: status === 'training' ? 'pointer' : 'default',
                              backgroundColor: selectedDataset === ds.id ? '#f1f5f9' : '#fff'
                            }}
                          >
                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                              <LayoutGrid size={18} style={{ color: selectedDataset === ds.id ? '#475569' : '#94a3b8' }} />
                              <div className="text-truncate">
                                <p className="mb-0 fw-medium text-truncate text-dark" style={{ fontSize: '0.9rem' }}>
                                  {ds.name}
                                </p>
                                <small className="text-muted">{ds.targetColumn} • {ds.size}</small>
                              </div>
                            </div>
                            {selectedDataset === ds.id && <CheckCircle size={16} style={{ color: '#475569' }} />}
                          </div>
                        ))}
                      </div>
                  )}

                </div>
              </Card>

              {/* Solver Configuration */}
              <Card>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Sliders style={{ color: '#475569' }} size={20} />
                  <h5 className="mb-0 fw-bold">2. Configuración del Solver</h5>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Algoritmo</label>
                    <select 
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      disabled={status === 'training'}
                      className="form-select"
                    >
                      {MODEL_TYPES.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.type})</option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Iteraciones</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={iterations}
                        onChange={(e) => setIterations(Number(e.target.value))}
                        disabled={status === 'training'}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-uppercase text-muted fw-bold" style={{ fontSize: '0.75rem' }}>Población</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={populationSize}
                        onChange={(e) => setPopulationSize(Number(e.target.value))}
                        disabled={status === 'training'}
                      />
                    </div>
                  </div>

                  {status === 'completed' ? (
                    <button 
                      onClick={startOptimization}
                      className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2"
                      style={{ color: '#475569', borderColor: '#475569' }}
                    >
                      <RefreshCw size={20} /> Nueva Optimización
                    </button>
                  ) : (
                    <button 
                      onClick={startOptimization}
                      disabled={status === 'training'}
                      className={`btn w-100 d-flex align-items-center justify-content-center gap-2 fw-bold mt-2 py-2 text-white border-0`}
                      style={{ 
                        backgroundColor: status === 'training' ? '#cbd5e1' : '#475569',
                        cursor: status === 'training' ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {status === 'training' ? (
                        <>
                          <RefreshCw className="spin-animation" size={20} /> Optimizando...
                        </>
                      ) : (
                        <>
                          <Play size={20} /> Ejecutar Solver
                        </>
                      )}
                    </button>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* COLUMNA DERECHA: VISUALIZACIÓN */}
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-4">
            
              {/* Status & Progress (Con Objective Curve) */}
              <Card className="position-relative overflow-hidden">
                 {status === 'training' && (
                    <div className="position-absolute top-0 start-0" style={{ height: '4px', width: `${progress}%`, transition: 'width 0.3s ease', backgroundColor: '#475569' }}></div>
                 )}
                 
                 <div className="d-flex justify-content-between align-items-start mb-4">
                   <div>
                     <h4 className="fw-bold mb-1">Convergencia de Función Objetivo</h4>
                     <p className="text-muted small d-flex align-items-center gap-2 mb-0">
                       {status === 'idle' && <><Badge type="secondary">Inactivo</Badge> Defina función de costo e inicie.</>}
                       {status === 'training' && <><Badge type="slate">Calculando</Badge> {currentStep}</>}
                       {status === 'completed' && <><Badge type="success">Óptimo</Badge> Mínimo global (o local) alcanzado.</>}
                     </p>
                   </div>
                   <div className="text-end">
                      <div className="h2 fw-light font-monospace mb-0" style={{ color: '#475569' }}>
                        {optLogs.length > 0 ? optLogs[optLogs.length - 1].objective : '0.0'}
                      </div>
                      <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Costo Total (Minimizar)</div>
                   </div>
                 </div>

                 {/* Chart Area - Objective Value Curve */}
                 <div className="bg-light rounded border p-2 position-relative" style={{ height: '250px' }}>
                   {optLogs.length === 0 ? (
                     <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                       <TrendingUp size={48} className="mb-2 opacity-50" />
                       <p className="fw-medium mb-0">Ejecute el solver para ver la reducción de costos</p>
                     </div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={optLogs}>
                         <defs>
                           <linearGradient id="colorObj" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#64748b" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
                         <XAxis dataKey="iter" hide />
                         <YAxis domain={['auto', 'auto']} hide />
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#6c757d' }}
                         />
                         <Area 
                            type="monotone" 
                            dataKey="objective" 
                            name="Costo Función"
                            stroke="#475569" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorObj)" 
                            isAnimationActive={false}
                          />
                       </AreaChart>
                     </ResponsiveContainer>
                   )}
                 </div>
              </Card>

              {/* Results Section */}
              {status === 'completed' && finalMetrics && (
                <div className="row g-4">
                  
                  {/* Metrics Card */}
                  <div className="col-md-4">
                    <Card className="h-100">
                      <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <CheckCircle size={18} className="text-success" />
                        KPIs de Solución
                      </h5>
                      <div className="d-flex flex-column gap-3">
                         <div className="p-3 bg-light rounded border border-start border-4 border-success">
                            <div className="h2 fw-bold text-dark mb-0">{finalMetrics.improvement}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Eficiencia Ganada</div>
                         </div>
                         
                         <div className="p-3 bg-light rounded border">
                            <div className="h4 fw-bold text-dark mb-0">{finalMetrics.constraints_met}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Restricciones Cumplidas</div>
                         </div>

                         <div className="p-3 bg-light rounded border">
                            <div className="h4 fw-bold text-dark mb-0">{finalMetrics.solve_time}</div>
                            <div className="text-uppercase text-muted fw-bold" style={{ fontSize: '0.7rem' }}>Tiempo de Cómputo</div>
                         </div>
                      </div>
                    </Card>
                  </div>

                  {/* Comparative Chart (Before vs After) */}
                  <div className="col-md-8">
                    <Card className="h-100">
                       <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <LayoutGrid size={18} className="text-secondary" />
                        Distribución de Camas (Actual vs Optimizada)
                      </h5>
                      <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={comparisonData}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Bar dataKey="Actual" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Asignación Actual" />
                            <Bar dataKey="Optimizado" fill="#475569" radius={[4, 4, 0, 0]} name="Propuesta Óptima" />
                            {/* Línea de capacidad podría ir aquí si Recharts soportara multi-tipo fácil en BarChart simple, pero las barras funcionan bien */}
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-center text-muted small mt-2 mb-0">La propuesta busca equilibrar la carga sin exceder capacidades críticas.</p>
                    </Card>
                  </div>

                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .bg-slate { background-color: #475569 !important; }
      `}</style>
    </div>
  );
}