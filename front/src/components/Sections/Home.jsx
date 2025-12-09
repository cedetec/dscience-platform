import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import { 
  DollarSign, 
  Share2, 
  ThumbsUp, 
  Star, 
  Activity,
  MoreHorizontal,
  TrendingUp
} from "lucide-react";

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
  </div>
);

export default function Home() {
    // --- Datos ficticios ---
    const barData = [
        { name: "Ene", 2023: 30, 2024: 45 },
        { name: "Feb", 2023: 50, 2024: 60 },
        { name: "Mar", 2023: 45, 2024: 55 },
        { name: "Abr", 2023: 70, 2024: 80 },
        { name: "May", 2023: 90, 2024: 95 },
    ];
    
    const areaData = [
        { name: "Lun", visitas: 40, clicks: 24 },
        { name: "Mar", visitas: 30, clicks: 13 },
        { name: "Mié", visitas: 20, clicks: 98 },
        { name: "Jue", visitas: 27, clicks: 39 },
        { name: "Vie", visitas: 18, clicks: 48 },
        { name: "Sáb", visitas: 23, clicks: 38 },
        { name: "Dom", visitas: 34, clicks: 43 },
    ];
    
    const pieData = [
        { name: "Completado", value: 45 },
        { name: "Pendiente", value: 55 },
    ];
    
    const COLORS = ["#4338ca", "#cbd5e1"]; // Indigo y Slate para mantener la paleta
    // ------------------------------------

    return (
        <div className="bg-light min-vh-100 py-4 font-sans text-dark">
            <div className="container-fluid" style={{ maxWidth: '1600px' }}>
                
                {/* Header Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <h2 className="fw-bold text-dark mb-3">Dashboard Personal</h2>
                        
                        <div 
                            className="p-5 mb-4 rounded-4 shadow-sm text-white position-relative overflow-hidden" 
                            style={{ backgroundColor: '#112240' }}
                        >
                            {/* Elemento decorativo de fondo */}
                            <div className="position-absolute end-0 bottom-0 opacity-10 p-4">
                                <Activity size={120} />
                            </div>
                            
                            <div className="position-relative z-1">
                                <h1 className="fw-bold mb-3">Bienvenido al Laboratorio Virtual</h1>
                                <p className="mb-0 text-light opacity-75 fs-5" style={{ maxWidth: '700px' }}>
                                    Seleccione un microservicio para comenzar su investigación o revise sus estadísticas recientes.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sección de Tarjetas Superiores (Stats) */}
                <div className="row g-4 mb-4">
                    <div className="col-md-6 col-xl-3">
                        <Card className="h-100 transition-hover">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted small text-uppercase fw-bold mb-1">Ingresos Totales</p>
                                    <h2 className="fw-bold text-dark mb-0">$628</h2>
                                    <span className="text-success small d-flex align-items-center gap-1 mt-2">
                                        <TrendingUp size={14} /> +12% mes anterior
                                    </span>
                                </div>
                                <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning">
                                    <DollarSign size={24} />
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <Card className="h-100 transition-hover">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted small text-uppercase fw-bold mb-1">Interacciones</p>
                                    <h2 className="fw-bold text-dark mb-0">2,434</h2>
                                    <span className="text-muted small mt-2 d-block">Total compartido</span>
                                </div>
                                <div className="p-3 rounded-circle bg-danger bg-opacity-10 text-danger">
                                    <Share2 size={24} />
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <Card className="h-100 transition-hover">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted small text-uppercase fw-bold mb-1">Me Gusta</p>
                                    <h2 className="fw-bold text-dark mb-0">1,259</h2>
                                    <span className="text-success small d-flex align-items-center gap-1 mt-2">
                                        <TrendingUp size={14} /> +5.4% esta semana
                                    </span>
                                </div>
                                <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                                    <ThumbsUp size={24} />
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="col-md-6 col-xl-3">
                        <Card className="h-100 transition-hover">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted small text-uppercase fw-bold mb-1">Calificación</p>
                                    <h2 className="fw-bold text-dark mb-0">8.5</h2>
                                    <span className="text-muted small mt-2 d-block">Promedio global</span>
                                </div>
                                <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning" style={{ color: '#fbbf24' }}>
                                    <Star size={24} fill="#fbbf24" />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Sección de Gráficos */}
                <div className="row g-4">
                    
                    {/* Gráfico de Barras */}
                    <div className="col-lg-8">
                        <Card className="h-100">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold text-dark mb-0">Resultados Anuales</h5>
                                <button className="btn btn-sm btn-light rounded-circle p-2">
                                    <MoreHorizontal size={16} />
                                </button>
                            </div>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                        <Tooltip 
                                            cursor={{fill: '#f8fafc'}}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                                        <Bar dataKey="2023" name="Año Anterior" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={30} />
                                        <Bar dataKey="2024" name="Año Actual" fill="#4338ca" radius={[4, 4, 0, 0]} barSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </div>

                    {/* Gráfico Circular (Pie) */}
                    <div className="col-lg-4">
                        <Card className="h-100">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold text-dark mb-0">Progreso de Tareas</h5>
                            </div>
                            <div className="position-relative" style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* Texto central */}
                                <div className="position-absolute top-50 start-50 translate-middle text-center">
                                    <h3 className="fw-bold text-dark mb-0">45%</h3>
                                    <small className="text-muted">Completado</small>
                                </div>
                            </div>
                            <div className="d-flex justify-content-center gap-4 mt-2">
                                <div className="d-flex align-items-center gap-2 small">
                                    <span className="rounded-circle" style={{width: 10, height: 10, backgroundColor: COLORS[0]}}></span> Completado
                                </div>
                                <div className="d-flex align-items-center gap-2 small">
                                    <span className="rounded-circle" style={{width: 10, height: 10, backgroundColor: COLORS[1]}}></span> Pendiente
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Gráfico de Área (Tendencia) */}
                    <div className="col-12">
                        <Card>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold text-dark mb-0">Tendencia de Actividad Semanal</h5>
                                <span className="badge bg-light text-dark border">Últimos 7 días</span>
                            </div>
                            <div style={{ width: '100%', height: 250 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={areaData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorVisitas" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#4338ca" stopOpacity={0.2}/>
                                                <stop offset="95%" stopColor="#4338ca" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                        <Area 
                                            type="monotone" 
                                            dataKey="visitas" 
                                            stroke="#4338ca" 
                                            strokeWidth={3}
                                            fillOpacity={1} 
                                            fill="url(#colorVisitas)" 
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="clicks" 
                                            stroke="#94a3b8" 
                                            strokeWidth={2}
                                            fill="transparent" 
                                            strokeDasharray="5 5"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </div>

                </div>
            </div>
            <style>{`
                .transition-hover { transition: transform 0.2s ease; }
                .transition-hover:hover { transform: translateY(-5px); }
            `}</style>
        </div>
    );
}