import React, { useState } from 'react';
import { 
  User, 
  Award, 
  Clock, 
  Activity, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  MessageSquare, 
  BarChart2, 
  Cpu, 
  Zap, 
  TrendingUp,
  Download,
  Share2
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid // <--- Agregado aquí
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
    primary: { bg: '#e0e7ff', text: '#4338ca' },
    success: { bg: '#dcfce7', text: '#15803d' },
    warning: { bg: '#fff7ed', text: '#c2410c' },
    dark: { bg: '#1f2937', text: '#f3f4f6' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---
const USER_PROFILE = {
  name: "Dr. Alex Data",
  role: "Senior AI Analyst",
  level: "Experto",
  totalInferences: 1245,
  hoursSaved: 320,
  joined: "Ene 2024"
};

const SKILLS_DATA = [
  { subject: 'Visión Comp.', A: 120, fullMark: 150 },
  { subject: 'NLP / Texto', A: 98, fullMark: 150 },
  { subject: 'Predicción', A: 86, fullMark: 150 },
  { subject: 'Clustering', A: 65, fullMark: 150 },
  { subject: 'Optimización', A: 40, fullMark: 150 },
];

const ACTIVITY_LOG = [
  { id: 1, action: 'Diagnóstico Rayos-X', model: 'ResNet50', date: 'Hoy, 10:23 AM', status: 'success', type: 'vision' },
  { id: 2, action: 'Clasificación Triage', model: 'BioBERT v3', date: 'Hoy, 09:15 AM', status: 'success', type: 'nlp' },
  { id: 3, action: 'Predicción Camas UCI', model: 'XGBoost', date: 'Ayer, 16:40 PM', status: 'warning', type: 'prediction' },
  { id: 4, action: 'Segmentación Pacientes', model: 'K-Means', date: 'Ayer, 14:20 PM', status: 'success', type: 'clustering' },
  { id: 5, action: 'Detección Melanoma', model: 'DermoScan', date: '08 Oct, 11:00 AM', status: 'error', type: 'vision' },
];

const WEEKLY_ACTIVITY = [
  { day: 'Lun', count: 12 },
  { day: 'Mar', count: 18 },
  { day: 'Mié', count: 5 },
  { day: 'Jue', count: 24 },
  { day: 'Vie', count: 15 },
  { day: 'Sáb', count: 2 },
  { day: 'Dom', count: 0 },
];

export default function App() {
  const [timeRange, setTimeRange] = useState('Semana');

  const getTypeIcon = (type) => {
    switch(type) {
      case 'vision': return <Eye size={16} className="text-info" />;
      case 'nlp': return <MessageSquare size={16} className="text-warning" />;
      case 'prediction': return <TrendingUp size={16} className="text-success" />;
      case 'clustering': return <Activity size={16} className="text-primary" />;
      default: return <Cpu size={16} />;
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-5 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-dark bg-opacity-10 p-2 rounded-3 text-dark">
                 <User size={28} />
              </div>
              Mi Resumen de Trabajo
            </h1>
            <p className="text-muted ms-1 mb-0">Visualiza tu impacto, historial de inferencias y métricas de rendimiento.</p>
          </div>
          <div className="d-flex gap-2">
             <button className="btn btn-outline-secondary d-flex align-items-center gap-2 bg-white shadow-sm">
                <Share2 size={16} /> Compartir Perfil
             </button>
             <button className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
                <Download size={16} /> Exportar Reporte PDF
             </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: PERFIL Y METRICAS */}
          <div className="col-lg-4 col-xl-3">
             <div className="d-flex flex-column gap-4">
                
                {/* User Card */}
                <Card className="text-center position-relative overflow-hidden border-top border-4 border-primary">
                    <div className="position-absolute top-0 end-0 p-3">
                        <Badge type="warning"><Award size={12} className="me-1" /> Top 5%</Badge>
                    </div>
                    
                    <div className="mb-3 d-inline-block p-1 rounded-circle border border-2 border-primary border-opacity-25">
                        <div className="bg-light rounded-circle d-flex align-items-center justify-content-center text-secondary" style={{width: 80, height: 80}}>
                            <User size={40} />
                        </div>
                    </div>
                    
                    <h5 className="fw-bold text-dark mb-1">{USER_PROFILE.name}</h5>
                    <p className="text-muted small mb-3">{USER_PROFILE.role}</p>
                    
                    <div className="d-flex justify-content-center gap-2 mb-4">
                        <Badge type="light">{USER_PROFILE.level}</Badge>
                        <Badge type="light">Miembro desde {USER_PROFILE.joined}</Badge>
                    </div>

                    <div className="row g-0 border-top pt-3">
                        <div className="col-6 border-end">
                            <h4 className="fw-bold mb-0">{USER_PROFILE.totalInferences}</h4>
                            <small className="text-muted text-uppercase" style={{fontSize: '0.65rem'}}>Inferencias</small>
                        </div>
                        <div className="col-6">
                            <h4 className="fw-bold mb-0 text-success">{USER_PROFILE.hoursSaved}h</h4>
                            <small className="text-muted text-uppercase" style={{fontSize: '0.65rem'}}>Tiempo Ahorrado</small>
                        </div>
                    </div>
                </Card>

                {/* Skills Radar */}
                <Card>
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                        <Zap size={18} className="text-warning" /> Áreas de Dominio
                    </h6>
                    <div style={{ width: '100%', height: 220 }}>
                        <ResponsiveContainer>
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={SKILLS_DATA}>
                                <PolarGrid stroke="#e5e7eb" />
                                <PolarAngleAxis dataKey="subject" tick={{fontSize: 10, fill: '#6b7280'}} />
                                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                                <Radar name="Usuario" dataKey="A" stroke="#4338ca" strokeWidth={2} fill="#4338ca" fillOpacity={0.2} />
                                <Tooltip contentStyle={{borderRadius: '8px', fontSize: '12px'}} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-center text-muted small mt-0 mb-0">
                        Especialista en <strong>Visión Computacional</strong>.
                    </p>
                </Card>

             </div>
          </div>

          {/* COLUMNA DERECHA: ACTIVIDAD Y LOGS */}
          <div className="col-lg-8 col-xl-9">
            <div className="d-flex flex-column gap-4">
                
                {/* Activity Heatmap & Stats */}
                <div className="row g-4">
                    <div className="col-md-8">
                        <Card className="h-100">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                                    <Activity size={18} className="text-primary" /> Actividad Reciente
                                </h6>
                                <select 
                                    className="form-select form-select-sm border-0 bg-light" 
                                    style={{width: 'auto'}}
                                    value={timeRange}
                                    onChange={(e) => setTimeRange(e.target.value)}
                                >
                                    <option>Semana</option>
                                    <option>Mes</option>
                                </select>
                            </div>
                            <div style={{ width: '100%', height: 200 }}>
                                <ResponsiveContainer>
                                    <BarChart data={WEEKLY_ACTIVITY}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                        <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={30}>
                                            {WEEKLY_ACTIVITY.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.count > 15 ? '#4338ca' : '#a5b4fc'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </div>
                    <div className="col-md-4">
                        <Card className="h-100 bg-primary text-white" style={{background: 'linear-gradient(135deg, #4338ca 0%, #312e81 100%)'}}>
                            <div className="d-flex flex-column justify-content-between h-100">
                                <div>
                                    <h6 className="fw-bold opacity-75 mb-3">Modelo Más Usado</h6>
                                    <div className="d-flex align-items-center gap-3 mb-2">
                                        <div className="bg-white bg-opacity-20 p-2 rounded-3">
                                            <Eye size={24} />
                                        </div>
                                        <h3 className="mb-0 fw-bold">ResNet50</h3>
                                    </div>
                                    <p className="small opacity-75">Detección de Patologías (Rayos X)</p>
                                </div>
                                <div>
                                    <div className="d-flex justify-content-between text-white small mb-1">
                                        <span>Eficiencia</span>
                                        <span>94%</span>
                                    </div>
                                    <div className="progress bg-white bg-opacity-20" style={{height: 6}}>
                                        <div className="progress-bar bg-white" style={{width: '94%'}}></div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Historial Detallado */}
                <Card className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <Clock size={18} className="text-secondary" /> Historial de Inferencias
                        </h6>
                        <Badge type="light">Últimos 5 registros</Badge>
                    </div>
                    
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Tarea</th>
                                    <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Modelo</th>
                                    <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Fecha</th>
                                    <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0 text-end">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ACTIVITY_LOG.map((log) => (
                                    <tr key={log.id}>
                                        <td className="px-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="bg-light p-2 rounded-circle border">
                                                    {getTypeIcon(log.type)}
                                                </div>
                                                <span className="fw-medium text-dark">{log.action}</span>
                                            </div>
                                        </td>
                                        <td className="px-3">
                                            <span className="badge bg-light text-dark border font-monospace fw-normal">{log.model}</span>
                                        </td>
                                        <td className="px-3 text-muted small">
                                            {log.date}
                                        </td>
                                        <td className="px-3 text-end">
                                            {log.status === 'success' && <span className="text-success small d-flex align-items-center justify-content-end gap-1 fw-bold"><CheckCircle2 size={14} /> Completado</span>}
                                            {log.status === 'warning' && <span className="text-warning small d-flex align-items-center justify-content-end gap-1 fw-bold"><Activity size={14} /> Revisión</span>}
                                            {log.status === 'error' && <span className="text-danger small d-flex align-items-center justify-content-end gap-1 fw-bold"><XCircle size={14} /> Fallido</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-3 text-center">
                        <button className="btn btn-link text-muted small text-decoration-none">Ver historial completo</button>
                    </div>
                </Card>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}