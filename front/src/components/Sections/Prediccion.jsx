import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Activity, 
  Calendar, 
  Thermometer, // Para variables climáticas/estacionales
  Users, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  Share2,
  FileText,
  Cpu,
  ArrowRight,
  RefreshCw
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
  ReferenceLine,
  RefreshCw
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
    success: { bg: '#dcfce7', text: '#15803d' },
    primary: { bg: '#e0e7ff', text: '#4338ca' },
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
const TRAINED_MODELS = [
  { id: 'rf_v2.1', name: 'Random Forest v2.1 (Prod)', accuracy: '94%', date: '10 Oct 2024' },
  { id: 'xg_v3.0', name: 'XGBoost Experimental v3.0', accuracy: '96%', date: '12 Oct 2024' },
  { id: 'lstm_v1.5', name: 'LSTM DeepForecast v1.5', accuracy: '91%', date: '01 Sep 2024' },
];

export default function App() {
  // Estado de Inputs
  const [selectedModel, setSelectedModel] = useState(TRAINED_MODELS[0].id);
  const [horizonte, setHorizonte] = useState(7);
  const [factorEstacional, setFactorEstacional] = useState(1.2); // 1.0 es normal
  const [camasDisponibles, setCamasDisponibles] = useState(50);
  
  // Estado de Resultado
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = () => {
    setLoading(true);
    // Simular latencia de inferencia
    setTimeout(() => {
      generatePrediction();
      setLoading(false);
    }, 800);
  };

  const generatePrediction = () => {
    // Generar curva simulada basada en inputs
    const baseOccupancy = 35 + (factorEstacional * 10);
    const data = Array.from({ length: horizonte }, (_, i) => {
        const day = i + 1;
        // Tendencia con un poco de ruido
        const trend = Math.sin(day * 0.5) * 5 + (day * 1.5); 
        const pred = Math.min(100, Math.max(0, baseOccupancy + trend + (Math.random() * 5)));
        const lower = pred - 5;
        const upper = pred + 5;
        
        return {
            day: `Día ${day}`,
            pred: Math.round(pred),
            range: [Math.round(lower), Math.round(upper)], // Confidence interval
            capacity: camasDisponibles // Línea de capacidad
        };
    });

    const peakDay = data.reduce((max, obj) => obj.pred > max.pred ? obj : max, data[0]);

    setPrediction({
        data,
        peakVal: peakDay.pred,
        peakDay: peakDay.day,
        riskLevel: peakDay.pred > camasDisponibles ? 'Crítico' : peakDay.pred > (camasDisponibles * 0.85) ? 'Alto' : 'Normal',
        inferenceTime: '45ms'
    });
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                 <Activity size={28} />
              </div>
              Simulador de Predicción (Inferencia)
            </h1>
            <p className="text-muted ms-1 mb-0">Prueba los modelos entrenados con escenarios hipotéticos (What-if analysis).</p>
          </div>
          <div className="d-flex gap-2">
             <div className="d-flex align-items-center gap-2 px-3 py-2 bg-white rounded-pill border shadow-sm">
                <span className="status-dot bg-success rounded-circle" style={{width: 8, height: 8}}></span>
                <span className="small fw-bold text-muted">API de Inferencia: Online</span>
             </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONTROLES DE ESCENARIO */}
          <div className="col-lg-4 col-xl-3">
             <div className="d-flex flex-column gap-4">
                
                {/* Selección de Modelo */}
                <Card className="border-primary border-opacity-10 bg-primary bg-opacity-5">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-primary">
                        <Cpu size={18} /> Modelo Activo
                    </h6>
                    <select 
                        className="form-select border-primary border-opacity-25 fw-medium text-dark mb-2"
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                    >
                        {TRAINED_MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                    <div className="d-flex justify-content-between align-items-center px-1">
                         <span className="text-muted small">Precisión Test:</span>
                         <Badge type="success">{TRAINED_MODELS.find(m => m.id === selectedModel)?.accuracy}</Badge>
                    </div>
                </Card>

                {/* Parámetros de Entrada */}
                <Card>
                    <h6 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <Settings size={18} className="text-secondary" /> Parámetros de Entrada
                    </h6>

                    {/* Input: Horizonte */}
                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                            <span>Horizonte de Proyección</span>
                            <span className="text-primary">{horizonte} días</span>
                        </label>
                        <div className="d-flex align-items-center gap-3">
                            <Calendar size={18} className="text-muted" />
                            <input 
                                type="range" 
                                className="form-range" 
                                min="3" max="30" 
                                value={horizonte}
                                onChange={(e) => setHorizonte(Number(e.target.value))}
                            />
                        </div>
                    </div>

                    {/* Input: Factor Estacional */}
                    <div className="mb-4">
                         <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                            <span>Factor Viral/Estacional</span>
                            <span className={factorEstacional > 1.5 ? 'text-danger' : 'text-primary'}>{factorEstacional}x</span>
                        </label>
                        <div className="d-flex align-items-center gap-3">
                            <Thermometer size={18} className="text-muted" />
                            <input 
                                type="range" 
                                className="form-range" 
                                min="0.8" max="2.5" step="0.1"
                                value={factorEstacional}
                                onChange={(e) => setFactorEstacional(Number(e.target.value))}
                            />
                        </div>
                        <div className="d-flex justify-content-between text-muted" style={{fontSize: '0.65rem'}}>
                            <span>Bajo</span>
                            <span>Normal</span>
                            <span>Brote</span>
                        </div>
                    </div>

                    {/* Input: Capacidad */}
                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted">Capacidad Actual (Camas)</label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0"><Users size={16} /></span>
                            <input 
                                type="number" 
                                className="form-control border-start-0 ps-0" 
                                value={camasDisponibles}
                                onChange={(e) => setCamasDisponibles(Number(e.target.value))}
                            />
                        </div>
                    </div>

                    <button 
                        onClick={handlePredict}
                        disabled={loading}
                        className="btn btn-primary w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                    >
                        {loading ? (
                            <RefreshCw className="spin-animation" size={18} />
                        ) : (
                            <Play size={18} fill="currentColor" />
                        )}
                        {loading ? 'Calculando...' : 'Ejecutar Predicción'}
                    </button>

                </Card>
             </div>
          </div>

          {/* COLUMNA DERECHA: RESULTADOS */}
          <div className="col-lg-8 col-xl-9">
            {!prediction ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white opacity-75">
                    <div className="bg-light p-4 rounded-circle mb-4">
                        <TrendingUp size={64} className="text-muted opacity-25" />
                    </div>
                    <h4 className="fw-bold text-secondary">Listo para simular</h4>
                    <p className="text-muted max-w-md mx-auto">Ajusta los parámetros a la izquierda y ejecuta el modelo para ver la proyección de demanda.</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4 animate-fade-in">
                    
                    {/* KPI Cards */}
                    <div className="row g-4">
                        <div className="col-md-4">
                            <Card className="h-100 border-start border-4 border-primary">
                                <p className="text-uppercase text-muted small fw-bold mb-1">Pico Esperado</p>
                                <div className="d-flex align-items-end gap-2">
                                    <h2 className="fw-bold text-dark mb-0">{prediction.peakVal}</h2>
                                    <span className="text-muted mb-1 small">pacientes</span>
                                </div>
                                <span className="text-primary small fw-medium">Ocurre el {prediction.peakDay}</span>
                            </Card>
                        </div>
                        <div className="col-md-4">
                             <Card className={`h-100 border-start border-4 ${prediction.riskLevel === 'Crítico' ? 'border-danger' : prediction.riskLevel === 'Alto' ? 'border-warning' : 'border-success'}`}>
                                <p className="text-uppercase text-muted small fw-bold mb-1">Nivel de Riesgo</p>
                                <div className="d-flex align-items-center gap-2">
                                    <h2 className={`fw-bold mb-0 ${prediction.riskLevel === 'Crítico' ? 'text-danger' : prediction.riskLevel === 'Alto' ? 'text-warning' : 'text-success'}`}>
                                        {prediction.riskLevel}
                                    </h2>
                                    {prediction.riskLevel === 'Crítico' && <AlertCircle className="text-danger" />}
                                </div>
                                <span className="text-muted small">Basado en capacidad ({camasDisponibles})</span>
                            </Card>
                        </div>
                        <div className="col-md-4">
                            <Card className="h-100 bg-dark text-white" style={{background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)'}}>
                                <div className="d-flex justify-content-between h-100 flex-column">
                                    <div>
                                        <p className="text-uppercase opacity-50 small fw-bold mb-1">Confianza del Modelo</p>
                                        <h2 className="fw-bold mb-0">95.2%</h2>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-end mt-2">
                                        <span className="small opacity-50">Inferencia: {prediction.inferenceTime}</span>
                                        <CheckCircle2 size={20} className="text-success" />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* Chart Principal */}
                    <Card>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold text-dark mb-0">Proyección de Ocupación</h5>
                            <div className="d-flex align-items-center gap-3">
                                <div className="d-flex align-items-center gap-2 small">
                                    <span className="d-block rounded-circle bg-primary" style={{width:10, height:10}}></span> Predicción
                                </div>
                                <div className="d-flex align-items-center gap-2 small">
                                    <span className="d-block rounded-circle bg-danger" style={{width:10, height:10}}></span> Capacidad Límite
                                </div>
                                <div className="d-flex align-items-center gap-2 small">
                                    <span className="d-block rounded-circle bg-primary opacity-25" style={{width:10, height:10}}></span> Margen Error
                                </div>
                            </div>
                        </div>

                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <AreaChart data={prediction.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4338ca" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#4338ca" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <ReferenceLine y={camasDisponibles} stroke="red" strokeDasharray="3 3" label={{ position: 'top', value: 'Capacidad Máxima', fill: 'red', fontSize: 10 }} />
                                    <Area 
                                        type="monotone" 
                                        dataKey="range" 
                                        stroke="transparent" 
                                        fill="#4338ca" 
                                        fillOpacity={0.05} 
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="pred" 
                                        stroke="#4338ca" 
                                        strokeWidth={3}
                                        fill="url(#colorPred)" 
                                        activeDot={{ r: 6 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-3 p-3 bg-light rounded border-start border-4 border-info">
                             <h6 className="fw-bold small text-dark mb-1">Insights Automáticos</h6>
                             <p className="text-muted small mb-0">
                                 Se proyecta un aumento de demanda a partir del <strong>{prediction.data[Math.floor(prediction.data.length/2)].day}</strong> debido al factor estacional elevado ({factorEstacional}x). Se recomienda habilitar camas convertibles si la tendencia se mantiene.
                             </p>
                        </div>
                    </Card>

                    {/* Explicabilidad (Feature Importance Simplificado) */}
                    <div className="row">
                        <div className="col-12">
                             <Card>
                                <h6 className="fw-bold mb-3 small text-uppercase text-muted">Variables de mayor impacto en esta predicción</h6>
                                <div className="d-flex flex-column gap-3">
                                    <div>
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span>Factor Estacional</span>
                                            <span className="fw-bold">High Impact (+45%)</span>
                                        </div>
                                        <div className="progress" style={{height: 6}}>
                                            <div className="progress-bar bg-primary" style={{width: '85%'}}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span>Tendencia Histórica (Últimos 7 días)</span>
                                            <span className="fw-bold">Medium Impact (+20%)</span>
                                        </div>
                                        <div className="progress" style={{height: 6}}>
                                            <div className="progress-bar bg-info" style={{width: '45%'}}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span>Día de la Semana</span>
                                            <span className="fw-bold">Low Impact (+5%)</span>
                                        </div>
                                        <div className="progress" style={{height: 6}}>
                                            <div className="progress-bar bg-secondary" style={{width: '15%'}}></div>
                                        </div>
                                    </div>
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
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}