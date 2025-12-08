import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
// Importamos los iconos necesarios
import { DollarSign, Share2, ThumbsUp, Star } from "lucide-react";
import "../Style.css"; // Asegúrate de que este archivo tenga los estilos nuevos

export default function Home() {
    // --- Datos ficticios (Sin cambios) ---
    const barData = [
        { name: "Jan", 2019: 30, 2020: 20 },
        { name: "Feb", 2019: 50, 2020: 40 },
        { name: "Mar", 2019: 45, 2020: 35 },
        { name: "Apr", 2019: 70, 2020: 50 },
        { name: "May", 2019: 90, 2020: 65 },
    ];
    
    const areaData = [
        { name: "Jan", uv: 40, pv: 24 },
        { name: "Feb", uv: 30, pv: 13 },
        { name: "Mar", uv: 20, pv: 98 },
        { name: "Apr", uv: 27, pv: 39 },
        { name: "May", uv: 18, pv: 48 },
    ];
    
    const pieData = [
        { name: "Completed", value: 45 },
        { name: "Pending", value: 55 },
    ];
    
    const COLORS = ["#0088FE", "#FF8042"];
    // ------------------------------------

    return (
        <div className="dashboard-wrapper">
            <h2 className="dashboard-title">Dashboard User</h2>
            <div 
                className="p-5 mb-5 rounded-3 shadow-sm text-white" 
                style={{ backgroundColor: '#112240' }}
                >
                <h1 className="fw-bold mb-3">Bienvenido al Laboratorio Virtual</h1>
                <p className="mb-0 text-light opacity-75" style={{ maxWidth: '700px' }}>
                    Seleccione un microservicio para comenzar su investigación.
                </p>
            </div>

            {/* Sección de Tarjetas Superiores */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{color: '#FFD700'}}> {/* Color dorado */}
                        <DollarSign size={24} />
                        <span>Earnings</span>
                    </div>
                    <h3>$628</h3>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{color: '#FF5722'}}> {/* Color naranja */}
                        <Share2 size={24} />
                        <span>Shares</span>
                    </div>
                    <h3>2434</h3>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{color: '#FFC107'}}> {/* Color amarillo */}
                        <ThumbsUp size={24} />
                        <span>Likes</span>
                    </div>
                    <h3>1259</h3>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{color: '#FFD700'}}> {/* Color dorado */}
                        <Star size={24} />
                        <span>Rating</span>
                    </div>
                    <h3>8.5</h3>
                </div>
            </div>

            {/* Sección de Gráficos */}
            <div className="charts-grid">
                <div className="chart-panel">
                    <h4>Resultados</h4>
                    {/* Usamos ResponsiveContainer para que se adapte al panel */}
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: 'transparent'}}/>
                            <Legend wrapperStyle={{paddingTop: '10px'}}/>
                            <Bar dataKey="2019" fill="#8884d8" radius={[4, 4, 0, 0]} barSize={20} />
                            <Bar dataKey="2020" fill="#82ca9d" radius={[4, 4, 0, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-panel">
                    <h4>Tendencia</h4>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={areaData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip />
                            <Area type="monotone" dataKey="uv" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                            <Area type="monotone" dataKey="pv" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-panel pie-panel">
                    <h4>Progreso</h4>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70} // Hacemos el agujero más grande como en la foto
                                outerRadius={90}
                                fill="#8884d8"
                                paddingAngle={0}
                                dataKey="value"
                                stroke="none" // Quitamos el borde blanco
                            >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                            </Pie>
                             {/* Opcional: Añadir tooltip al pie chart si lo deseas */}
                             <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}