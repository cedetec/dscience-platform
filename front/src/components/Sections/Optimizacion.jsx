import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Activity, 
  TrendingUp, 
  Zap, 
  LayoutGrid, 
  Sliders, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  Users,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ReferenceLine,
  Area,
  AreaChart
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
    slate: { bg: '#f1f5f9', text: '#475569' }, // Slate theme
    success: { bg: '#dcfce7', text: '#15803d' },
    primary: { bg: '#e0e7ff', text: '#4338ca' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---
const SOLVER_MODELS = [
  { id: 'simplex_v2', name: 'Simplex Resource Allocator v2', type: 'Linear Programming' },
  { id: 'genetic_v5', name: 'Genetic Scheduler v5', type: 'Metaheuristic' },
  { id: 'ortools_sat', name: 'Google OR-Tools SAT', type: 'Constraint Programming' },
];

export default function App() {
  // Estado Inputs
  const [selectedSolver, setSelectedSolver] = useState(SOLVER_MODELS[0].id);
  const [inputs, setInputs] = useState({
    camasDisponibles: 120,
    personalTurno: 45,
    presupuestoOp: 50000, // USD
    demandaPacientes: 95
  });
  
  // Estado Resultados
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOptimize = () => {
    setLoading(true);
    setResult(null);

    setTimeout(() => {
      // Simulación de lógica de optimización
      // Escenario Base (Ineficiente) vs Optimizado
      
      const utilization = inputs.demandaPacientes / inputs.camasDisponibles;
      const isOverloaded = utilization > 1;

      // Generar datos comparativos
      const comparisonData = [
        { category: 'Uso de Camas', Base: Math.min(inputs.camasDisponibles, inputs.demandaPacientes), Optimizado: Math.min(inputs.camasDisponibles, inputs.demandaPacientes * 0.95) }, // Optimizando altas
        { category: 'Personal Requerido', Base: inputs.personalTurno, Optimizado: Math.max(20, Math.floor(inputs.personalTurno * 0.85)) }, // Ahorro de personal
        { category: 'Costo Operativo (k)', Base: inputs.presupuestoOp / 1000, Optimizado: (inputs.presupuestoOp * 0.82) / 1000 }, // Ahorro de costo
      ];

      // Datos de Convergencia (simulando iteraciones del solver)
      const convergenceData = Array.from({ length: 20 }, (_, i) => ({
        iter: i + 1,
        cost: 10000 * Math.exp(-0.2 * i) + 2000 + (Math.random() * 500)
      }));

      setResult({
        status: isOverloaded ? 'Factible con Retrasos' : 'Óptimo',
        savings: '18%',
        efficiency: '94%',
        comparisonData,
        convergenceData,
        solveTime: '1.2s'
      });
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-secondary bg-opacity-10 p-2 rounded-3 text-secondary" style={{ color: '#475569' }}>
                 <Zap size={28} fill="currentColor" />
              </div>
              Simulador de Optimización (Solver)
            </h1>
            <p className="text-muted ms-1 mb-0">Evalúa escenarios de asignación de recursos para maximizar la eficiencia hospitalaria.</p>
          </div>
          <div className="d-flex gap-2">
             <div className="d-flex align-items-center gap-2 px-3 py-2 bg-white rounded-pill border shadow-sm">
                <Settings size={16} className="text-secondary" />
                <span className="small fw-bold text-muted">Motor: {SOLVER_MODELS.find(s => s.id === selectedSolver)?.name}</span>
             </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: INPUTS (Restricciones) */}
          <div className="col-lg-4">
             <div className="d-flex flex-column gap-4">
                
                {/* Selección de Solver */}
                <Card className="border-0 bg-white shadow-sm">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-dark">
                        <Sliders size={18} className="text-secondary" /> Algoritmo
                    </h6>
                    <select 
                        className="form-select border-secondary border-opacity-25 text-dark mb-2"
                        value={selectedSolver}
                        onChange={(e) => setSelectedSolver(e.target.value)}
                    >
                        {SOLVER_MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                    <div className="d-flex justify-content-between align-items-center px-1">
                         <span className="text-muted small">Método: {SOLVER_MODELS.find(m => m.id === selectedSolver)?.type}</span>
                         <Badge type="slate">v2.4</Badge>
                    </div>
                </Card>

                {/* Área de Entrada: Recursos y Restricciones */}
                <Card className="h-100">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <LayoutGrid size={18} className="text-secondary" /> Recursos Disponibles
                        </h6>
                        <span className="text-muted small">Escenario A</span>
                    </div>

                    <div className="d-flex flex-column gap-4">
                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>Camas Totales (UCI + Sala)</span>
                                <span className="text-dark fw-bold">{inputs.camasDisponibles}</span>
                            </label>
                            <input 
                                type="range" className="form-range" min="50" max="300" step="10"
                                value={inputs.camasDisponibles} 
                                onChange={(e) => setInputs({...inputs, camasDisponibles: Number(e.target.value)})} 
                                style={{accentColor: '#475569'}} 
                            />
                        </div>

                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>Personal por Turno</span>
                                <span className="text-dark fw-bold">{inputs.personalTurno}</span>
                            </label>
                            <input 
                                type="range" className="form-range" min="10" max="100" 
                                value={inputs.personalTurno} 
                                onChange={(e) => setInputs({...inputs, personalTurno: Number(e.target.value)})} 
                                style={{accentColor: '#475569'}} 
                            />
                        </div>

                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>Presupuesto Operativo (Diario)</span>
                                <span className="text-success fw-bold">${inputs.presupuestoOp.toLocaleString()}</span>
                            </label>
                            <input 
                                type="range" className="form-range" min="10000" max="100000" step="1000"
                                value={inputs.presupuestoOp} 
                                onChange={(e) => setInputs({...inputs, presupuestoOp: Number(e.target.value)})} 
                                style={{accentColor: '#15803d'}} 
                            />
                        </div>

                        <div className="pt-3 border-top">
                            <label className="form-label small fw-bold text-primary d-flex justify-content-between">
                                <span>Demanda Estimada (Pacientes)</span>
                                <span>{inputs.demandaPacientes}</span>
                            </label>
                            <input 
                                type="range" className="form-range" min="20" max="200" 
                                value={inputs.demandaPacientes} 
                                onChange={(e) => setInputs({...inputs, demandaPacientes: Number(e.target.value)})} 
                                style={{accentColor: '#0f172a'}} 
                            />
                            <div className="progress mt-2" style={{height: '6px'}}>
                                <div 
                                    className={`progress-bar ${inputs.demandaPacientes > inputs.camasDisponibles ? 'bg-danger' : 'bg-primary'}`} 
                                    style={{width: `${Math.min(100, (inputs.demandaPacientes / inputs.camasDisponibles) * 100)}%`}}
                                ></div>
                            </div>
                            <small className="text-muted d-block mt-1 text-end">Ocupación proyectada</small>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-top">
                        <button 
                            onClick={handleOptimize}
                            disabled={loading}
                            className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white border-0"
                            style={{ backgroundColor: '#475569' }}
                        >
                            {loading ? (
                                <Activity className="spin-animation" size={18} />
                            ) : (
                                <TrendingUp size={18} />
                            )}
                            {loading ? 'Optimizando...' : 'Ejecutar Solver'}
                        </button>
                    </div>
                </Card>
             </div>
          </div>

          {/* COLUMNA DERECHA: RESULTADOS */}
          <div className="col-lg-8">
            {!result ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white opacity-75">
                    <div className="bg-light p-4 rounded-circle mb-4" style={{color: '#475569'}}>
                        <Settings size={64} className="opacity-25" />
                    </div>
                    <h4 className="fw-bold text-secondary">Solver Inactivo</h4>
                    <p className="text-muted max-w-md mx-auto">Configura los recursos y la demanda para encontrar la asignación óptima.</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4 animate-fade-in">
                    
                    {/* Tarjeta de KPIs */}
                    <div className="row g-4">
                        <div className="col-md-4">
                            <Card className="h-100 border-start border-4 border-success">
                                <p className="text-uppercase text-muted small fw-bold mb-1">Ahorro Proyectado</p>
                                <div className="d-flex align-items-end gap-2">
                                    <h2 className="fw-bold text-dark mb-0">{result.savings}</h2>
                                    <TrendingUp className="text-success mb-1" size={20} />
                                </div>
                                <span className="text-muted small">vs. Asignación Base</span>
                            </Card>
                        </div>
                        <div className="col-md-4">
                            <Card className="h-100 border-start border-4 border-primary">
                                <p className="text-uppercase text-muted small fw-bold mb-1">Eficiencia Operativa</p>
                                <h2 className="fw-bold text-dark mb-0">{result.efficiency}</h2>
                                <span className="text-muted small">Recursos utilizados óptimamente</span>
                            </Card>
                        </div>
                        <div className="col-md-4">
                            <Card className="h-100 bg-dark text-white" style={{background: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)'}}>
                                <div className="d-flex justify-content-between h-100 flex-column">
                                    <div>
                                        <p className="text-uppercase opacity-50 small fw-bold mb-1">Estado de Solución</p>
                                        <h2 className="fw-bold mb-0 text-white">{result.status}</h2>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-end mt-2">
                                        <span className="small opacity-50">Tiempo Cómputo: {result.solveTime}</span>
                                        <CheckCircle size={20} className="text-success" />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>

                    <div className="row g-4">
                        {/* Gráfico Comparativo (Before/After) */}
                        <div className="col-md-7">
                            <Card className="h-100">
                                <h6 className="fw-bold text-dark mb-4">Impacto de la Optimización</h6>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={result.comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="category" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                                            <YAxis axisLine={false} tickLine={false} />
                                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                            <Legend wrapperStyle={{paddingTop: '10px'}} />
                                            <Bar dataKey="Base" fill="#cbd5e1" name="Escenario Actual" radius={[4, 4, 0, 0]} barSize={40} />
                                            <Bar dataKey="Optimizado" fill="#475569" name="Propuesta Óptima" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </div>

                        {/* Gráfico de Convergencia */}
                        <div className="col-md-5">
                            <Card className="h-100">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h6 className="fw-bold text-dark mb-0">Convergencia del Costo</h6>
                                    <Badge type="slate">Minimización</Badge>
                                </div>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <AreaChart data={result.convergenceData}>
                                            <defs>
                                                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#475569" stopOpacity={0.2}/>
                                                    <stop offset="95%" stopColor="#475569" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="iter" hide />
                                            <YAxis hide domain={['auto', 'auto']} />
                                            <Tooltip labelFormatter={(v) => `Iteración ${v}`} />
                                            <Area type="monotone" dataKey="cost" stroke="#475569" strokeWidth={2} fillOpacity={1} fill="url(#colorCost)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="text-center text-muted small mt-2">
                                    El algoritmo encontró el mínimo global en la iteración 18.
                                </p>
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