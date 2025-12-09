import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Activity, 
  Network, 
  Users,
  Layers,
  CheckCircle,
  RefreshCw,
  Zap,
  UserPlus,
  Target,
  Info
} from 'lucide-react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  Legend,
  ReferenceLine,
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
    purple: { bg: '#f3f4f6', text: '#7c3aed' }, // Purple theme
    success: { bg: '#dcfce7', text: '#15803d' },
    warning: { bg: '#ffedd5', text: '#c2410c' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---
const CLUSTERING_MODELS = [
  { id: 'kmeans_v4', name: 'K-Means Pacientes Crónicos v4', clusters: 4, type: 'Centroid-based' },
  { id: 'dbscan_v2', name: 'DBSCAN Outlier Detection', clusters: 'Dinámico', type: 'Density-based' },
  { id: 'hier_v1', name: 'Jerárquico Genético v1', clusters: 5, type: 'Connectivity-based' },
];

// Centroides simulados para la lógica de "distancia"
const CLUSTER_PROFILES = {
  'Grupo A': { label: 'Saludable / Bajo Riesgo', color: '#059669', desc: 'Pacientes con marcadores estables y hábitos saludables.', center: { imc: 22, glucosa: 85, presion: 110, edad: 30, actividad: 80 } },
  'Grupo B': { label: 'Riesgo Metabólico', color: '#d97706', desc: 'Pre-diabetes o hipertensión leve. Requiere monitoreo.', center: { imc: 28, glucosa: 110, presion: 135, edad: 45, actividad: 40 } },
  'Grupo C': { label: 'Crónico Complejo', color: '#7c3aed', desc: 'Patologías múltiples y edad avanzada.', center: { imc: 32, glucosa: 150, presion: 150, edad: 65, actividad: 20 } },
  'Grupo D': { label: 'Atletas / Alto Rendimiento', color: '#db2777', desc: 'Metabolismo acelerado y alta actividad física.', center: { imc: 24, glucosa: 80, presion: 105, edad: 25, actividad: 95 } },
};

export default function App() {
  // Estado Inputs
  const [selectedModel, setSelectedModel] = useState(CLUSTERING_MODELS[0].id);
  const [inputs, setInputs] = useState({
    edad: 45,
    imc: 26,
    glucosa: 95,
    presion: 120,
    actividad: 50 // Nivel actividad fisica 0-100
  });
  
  // Estado Resultados
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scatterData, setScatterData] = useState([]);

  // Generar datos de fondo para el scatter plot una sola vez
  useState(() => {
    const points = [];
    Object.keys(CLUSTER_PROFILES).forEach((group, i) => {
      const profile = CLUSTER_PROFILES[group];
      // Generar 30 puntos alrededor del centroide
      for(let j=0; j<30; j++) {
        points.push({
          x: profile.center.edad + (Math.random() * 20 - 10),
          y: profile.center.imc + (Math.random() * 6 - 3),
          cluster: group,
          fill: profile.color,
          opacity: 0.3 // Puntos de fondo tenues
        });
      }
    });
    setScatterData(points);
  }, []);

  const handleAnalyze = () => {
    setLoading(true);
    setResult(null);

    setTimeout(() => {
      // 1. Encontrar el cluster más cercano (Distancia Euclidiana simple simulada)
      let minDist = Infinity;
      let assignedGroup = 'Grupo A';

      Object.entries(CLUSTER_PROFILES).forEach(([key, profile]) => {
        const c = profile.center;
        // Distancia simplificada usando solo algunas vars para la demo
        const dist = Math.sqrt(
          Math.pow(inputs.edad - c.edad, 2) + 
          Math.pow(inputs.imc - c.imc, 2) + 
          Math.pow(inputs.glucosa - c.glucosa, 2)
        );
        if (dist < minDist) {
          minDist = dist;
          assignedGroup = key;
        }
      });

      const profile = CLUSTER_PROFILES[assignedGroup];

      // 2. Preparar datos para el Radar Chart (Comparativa)
      // Normalizamos valores para que se vean bien en el radar (0-100 o similar)
      const radarData = [
        { subject: 'Edad', A: inputs.edad, B: profile.center.edad, fullMark: 100 },
        { subject: 'IMC', A: inputs.imc * 3, B: profile.center.imc * 3, fullMark: 150 }, // Escalado visual
        { subject: 'Glucosa', A: inputs.glucosa / 2, B: profile.center.glucosa / 2, fullMark: 150 },
        { subject: 'Presión', A: inputs.presion / 1.5, B: profile.center.presion / 1.5, fullMark: 150 },
        { subject: 'Actividad', A: inputs.actividad, B: profile.center.actividad, fullMark: 100 },
      ];

      setResult({
        group: assignedGroup,
        ...profile,
        radarData,
        distance: minDist.toFixed(1),
        inferenceTime: '85ms'
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary" style={{color: '#7c3aed', backgroundColor: '#f3f4f6'}}>
                 <Network size={28} />
              </div>
              Simulador de Segmentación (Clustering)
            </h1>
            <p className="text-muted ms-1 mb-0">Perfilamiento automático de pacientes en grupos clínicos pre-definidos.</p>
          </div>
          <div className="d-flex gap-2">
             <div className="d-flex align-items-center gap-2 px-3 py-2 bg-white rounded-pill border shadow-sm">
                <Zap size={16} className="text-warning" fill="currentColor" />
                <span className="small fw-bold text-muted">Modelo Activo</span>
             </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: INPUTS */}
          <div className="col-lg-4">
             <div className="d-flex flex-column gap-4">
                
                {/* Selección de Modelo */}
                <Card className="border-0 bg-white shadow-sm">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{color: '#7c3aed'}}>
                        <Settings size={18} /> Configuración
                    </h6>
                    <select 
                        className="form-select border-light bg-light fw-medium text-dark mb-2"
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                    >
                        {CLUSTERING_MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                    <div className="d-flex justify-content-between align-items-center px-1">
                         <span className="text-muted small">Tipo: {CLUSTERING_MODELS.find(m => m.id === selectedModel)?.type}</span>
                         <Badge type="purple">{CLUSTERING_MODELS.find(m => m.id === selectedModel)?.clusters} Clusters</Badge>
                    </div>
                </Card>

                {/* Área de Entrada: Perfil del Paciente */}
                <Card className="h-100">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <UserPlus size={18} className="text-secondary" /> Perfil del Paciente
                        </h6>
                    </div>

                    <div className="d-flex flex-column gap-4">
                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>Edad</span>
                                <span className="text-dark">{inputs.edad} años</span>
                            </label>
                            <input type="range" className="form-range" min="18" max="90" value={inputs.edad} onChange={(e) => setInputs({...inputs, edad: Number(e.target.value)})} style={{accentColor: '#7c3aed'}} />
                        </div>

                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>IMC (Índice Masa Corporal)</span>
                                <span className="text-dark">{inputs.imc}</span>
                            </label>
                            <input type="range" className="form-range" min="15" max="45" value={inputs.imc} onChange={(e) => setInputs({...inputs, imc: Number(e.target.value)})} style={{accentColor: '#7c3aed'}} />
                            <div className="d-flex justify-content-between text-muted" style={{fontSize: '0.65rem'}}>
                                <span>Bajo</span>
                                <span>Normal</span>
                                <span>Sobrepeso</span>
                                <span>Obesidad</span>
                            </div>
                        </div>

                        <div className="row g-3">
                            <div className="col-6">
                                <label className="form-label small fw-bold text-muted">Glucosa (mg/dL)</label>
                                <input type="number" className="form-control" value={inputs.glucosa} onChange={(e) => setInputs({...inputs, glucosa: Number(e.target.value)})} />
                            </div>
                            <div className="col-6">
                                <label className="form-label small fw-bold text-muted">Presión Sistólica</label>
                                <input type="number" className="form-control" value={inputs.presion} onChange={(e) => setInputs({...inputs, presion: Number(e.target.value)})} />
                            </div>
                        </div>

                        <div>
                            <label className="form-label small fw-bold text-muted d-flex justify-content-between">
                                <span>Nivel de Actividad Física</span>
                                <span className="text-dark">{inputs.actividad}%</span>
                            </label>
                            <input type="range" className="form-range" min="0" max="100" value={inputs.actividad} onChange={(e) => setInputs({...inputs, actividad: Number(e.target.value)})} style={{accentColor: '#7c3aed'}} />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-top">
                        <button 
                            onClick={handleAnalyze}
                            disabled={loading}
                            className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white border-0"
                            style={{ backgroundColor: '#7c3aed' }}
                        >
                            {loading ? (
                                <RefreshCw className="spin-animation" size={18} />
                            ) : (
                                <Layers size={18} />
                            )}
                            {loading ? 'Segmentando...' : 'Analizar Perfil'}
                        </button>
                    </div>
                </Card>
             </div>
          </div>

          {/* COLUMNA DERECHA: RESULTADOS */}
          <div className="col-lg-8">
            {!result ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white opacity-75">
                    <div className="bg-light p-4 rounded-circle mb-4" style={{color: '#7c3aed'}}>
                        <Users size={64} className="opacity-25" />
                    </div>
                    <h4 className="fw-bold text-secondary">Defina el perfil clínico</h4>
                    <p className="text-muted max-w-md mx-auto">Ajuste las variables del paciente a la izquierda para encontrar su grupo de riesgo correspondiente.</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4 animate-fade-in">
                    
                    {/* Tarjeta de Resultado Principal */}
                    <Card className="border-start border-5" style={{borderColor: result.color}}>
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-4">
                            <div>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <span className="badge rounded-pill text-white px-3 py-1" style={{backgroundColor: result.color}}>{result.group}</span>
                                    <span className="text-muted small">Confianza (Distancia): {result.distance}</span>
                                </div>
                                <h2 className="fw-bold text-dark mb-1">{result.label}</h2>
                                <p className="text-muted mb-0 lead fs-6">{result.desc}</p>
                            </div>
                            <div className="text-end d-none d-md-block">
                                <Activity size={32} style={{color: result.color}} className="opacity-50" />
                            </div>
                        </div>
                    </Card>

                    <div className="row g-4">
                        {/* Gráfico de Radar (Comparativa) */}
                        <div className="col-md-6">
                            <Card className="h-100">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="fw-bold text-muted small text-uppercase mb-0">Paciente vs Promedio del Grupo</h6>
                                    <Info size={16} className="text-muted opacity-50" />
                                </div>
                                <div style={{ width: '100%', height: 280 }}>
                                    <ResponsiveContainer>
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.radarData}>
                                            <PolarGrid stroke="#e5e7eb" />
                                            <PolarAngleAxis dataKey="subject" tick={{fontSize: 10, fill: '#6b7280'}} />
                                            <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                                            <Radar name="Paciente" dataKey="A" stroke="#7c3aed" strokeWidth={2} fill="#7c3aed" fillOpacity={0.3} />
                                            <Radar name="Promedio Grupo" dataKey="B" stroke={result.color} strokeWidth={2} fill="transparent" strokeDasharray="3 3" />
                                            <Legend wrapperStyle={{fontSize: '11px', paddingTop: '10px'}} />
                                            <Tooltip contentStyle={{borderRadius: '8px', fontSize: '12px'}} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="text-center text-muted small mt-1 fst-italic">
                                    El área sombreada representa al paciente actual.
                                </p>
                            </Card>
                        </div>

                        {/* Mapa de Clusters (Scatter) */}
                        <div className="col-md-6">
                            <Card className="h-100">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="fw-bold text-muted small text-uppercase mb-0">Posición en Población (Edad vs IMC)</h6>
                                    <Target size={16} className="text-muted opacity-50" />
                                </div>
                                <div style={{ width: '100%', height: 280 }}>
                                    <ResponsiveContainer>
                                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" dataKey="x" name="Edad" unit=" años" fontSize={10} domain={[10, 90]} />
                                            <YAxis type="number" dataKey="y" name="IMC" fontSize={10} domain={[15, 40]} />
                                            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={() => null} /> {/* Tooltip simple off for clarity */}
                                            
                                            {/* Puntos de fondo (Población) */}
                                            <Scatter name="Población" data={scatterData} fill="#8884d8">
                                                {scatterData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={entry.opacity} />
                                                ))}
                                            </Scatter>
                                            
                                            {/* Punto del Paciente Actual */}
                                            <Scatter 
                                                name="Paciente Actual" 
                                                data={[{ x: inputs.edad, y: inputs.imc }]} 
                                                fill="#000000" 
                                                shape="star" 
                                                r={150} // Tamaño grande para destacar
                                            />
                                        </ScatterChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="text-center text-muted small mt-1">
                                    La estrella negra ★ indica la posición del paciente actual.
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