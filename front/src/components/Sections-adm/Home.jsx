import React, { useState, useEffect } from "react";
import { 
  Users, Box, FileText, Activity, Server, Clock, 
  PlayCircle, StopCircle, RefreshCw, Terminal, Shield, CheckCircle
} from 'lucide-react';

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "", noPadding = false }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px', overflow: 'hidden' }}>
    <div className={`card-body ${noPadding ? 'p-0' : 'p-4'}`}>
      {children}
    </div>
  </div>
);

// Componente Badge optimizado
const StatusBadge = ({ status }) => {
  // Aseguramos que status exista y lo pasamos a minúsculas
  const s = status ? status.toLowerCase() : 'unknown';
  const isRunning = s === 'running' || s === 'active';
  
  return (
    <span className={`badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 fit-content ${isRunning ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`} style={{ width: 'fit-content' }}>
      {isRunning ? <PlayCircle size={10} /> : <StopCircle size={10} />}
      {s.toUpperCase()}
    </span>
  );
};

// --- Mock Data (Respaldo si falla el backend) ---
const MOCK_DOCKER_STATS = [
  { id: 'c1', name: 'api-gateway', image: 'nginx:alpine', status: 'running', port: '80:80', cpu: '0.5%', mem: '12 MB', uptime: '4d 2h' },
  { id: 'c2', name: 'auth-service', image: 'node:18-alpine', status: 'running', port: '3000:3000', cpu: '2.1%', mem: '145 MB', uptime: '4d 2h' },
  { id: 'c3', name: 'ingestion-worker', image: 'python:3.9-slim', status: 'running', port: '-', cpu: '15.4%', mem: '450 MB', uptime: '2h 15m' },
  { id: 'c5', name: 'postgres-db', image: 'postgres:15', status: 'running', port: '5432:5432', cpu: '1.2%', mem: '210 MB', uptime: '15d' },
];

function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  
  // CORRECCIÓN 1: Inicializamos vacío para intentar carga real primero
  const [dockerContainers, setDockerContainers] = useState([]); 
  
  const [loading, setLoading] = useState(false); // Carga general (Usuarios)
  
  // CORRECCIÓN 2: Estado específico para la carga de Docker
  const [dockerLoading, setDockerLoading] = useState(false); 
  
  const [estadisticas, setEstadisticas] = useState({
    totalUsuarios: 12, modelosEntrenados: 8, archivosSubidos: 156, errores: 0, systemHealth: '98%'
  });

  // Carga de Usuarios
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const resUsers = await fetch("http://localhost:3000/api/usuarios");
        if (resUsers.ok) {
            const dataUsers = await resUsers.json();
            setUsuarios(dataUsers);
            setEstadisticas(prev => ({...prev, totalUsuarios: dataUsers.length}));
        } else {
             // Fallback Mock Data
             setUsuarios([
                { _id: '1', nombre: 'Admin Master', email: 'admin@sys.com', rol: 'Admin' },
                { _id: '2', nombre: 'Data Scientist', email: 'ds1@sys.com', rol: 'Editor' },
             ]);
        }
      } catch (err) {
        console.warn("Modo Offline activado para usuarios");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Función separada para Docker
  const fetchDockerStats = async () => {
    setDockerLoading(true); // Ahora sí existe esta variable
    try {
        const res = await fetch('http://localhost:3000/api/infra/docker-stats');
        const data = await res.json();
        if (data.ok) {
            const filteredData = data.data.filter(c => c.name.includes('dscience-'));
            setDockerContainers(filteredData);
        }
    } catch (error) {
        console.warn("Backend no disponible. Usando datos MOCK.");
        // CORRECCIÓN 3: Si falla la conexión, usamos el array MOCK
        const filteredMock = MOCK_DOCKER_STATS.filter(c => c.name.includes('dscience-'));
        setDockerContainers(filteredMock);
    } finally {
        setDockerLoading(false);
    }
  };

  // Intervalo para Docker
  useEffect(() => {
      fetchDockerStats();
      const interval = setInterval(fetchDockerStats, 10000); 
      return () => clearInterval(interval);
  }, []);

  const runningCount = dockerContainers.filter(c => c.status === 'running').length;
  const stoppedCount = dockerContainers.filter(c => c.status !== 'running').length;

  const [stats, setFileStats] = useState({
    total: 0,
    procesados: 0,
    pendientes: 0
  });

  // 2. Obtener datos al cargar
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/ingesta/stats"); // Ajusta tu URL
        const data = await res.json();
        if (data.ok) {
          setFileStats(data.stats);
        }
      } catch (error) {
        console.error("Error cargando stats de archivos", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header & Welcome Banner */}
        <div className="row mb-5">
            <div className="col-12">
                <div className="d-flex justify-content-between align-items-end mb-3">
                    <h2 className="fw-bold text-dark mb-0"> </h2>
                    <span className="text-muted small d-flex align-items-center gap-1">
                        <Clock size={14} /> Última actualización: {new Date().toLocaleTimeString()}
                    </span>
                </div>

                <div 
                    className="p-5 rounded-4 shadow-sm text-white position-relative overflow-hidden" 
                    style={{ backgroundColor: '#112240' }}
                >
                    {/* Decoración de fondo */}
                    <div className="position-absolute end-0 top-0 h-100 w-50 opacity-10" style={{background: 'radial-gradient(circle, rgba(100,255,218,0.4) 0%, rgba(17,34,64,0) 70%)', transform: 'translate(30%, -30%)'}}></div>
                    
                    <div className="position-relative z-1">
                        <h1 className="fw-bold mb-2 d-flex align-items-center gap-3">
                            <Terminal size={32} className="text-success" /> 
                            Laboratorio Virtual v2.0
                        </h1>
                        <p className="mb-4 text-light opacity-75 fs-5" style={{ maxWidth: '700px' }}>
                            Monitoreo en tiempo real de microservicios, gestión de usuarios y estado de la infraestructura de IA.
                        </p>  
                    </div>
                </div>
            </div>
        </div>

        {/* Tarjetas de Estadísticas */}
        <div className="row g-4 mb-5">
            <div className="col-md-6 col-lg-3">
                <Card className="h-100 border-start border-4 border-primary">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Usuarios Activos</p>
                            <h2 className="fw-bold text-dark mb-0">{estadisticas.totalUsuarios}</h2>
                        </div>
                        <div className="p-2 bg-primary bg-opacity-10 rounded text-primary">
                            <Users size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-success d-flex align-items-center gap-1">
                        <Activity size={12} /> +2 registrados hoy
                    </div>
                </Card>
            </div>

            <div className="col-md-6 col-lg-3">
                <Card className="h-100 border-start border-4 border-success">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Modelos ML</p>
                            <h2 className="fw-bold text-dark mb-0">{estadisticas.modelosEntrenados}</h2>
                        </div>
                        <div className="p-2 bg-success bg-opacity-10 rounded text-success">
                            <Box size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-muted">
                        8 listos para inferencia
                    </div>  
                </Card>
            </div>

            <div className="col-md-6 col-lg-3">
                <Card className="h-100 border-start border-4 border-warning">
        
                    {/* PARTE SUPERIOR: TOTAL GENERAL */}
                    <div className="d-flex justify-content-between align-items-start mb-4">
                    <div>
                        <p className="text-uppercase text-muted small fw-bold mb-1">Data Ingestada</p>
                        <h2 className="fw-bold text-dark mb-0 display-6" style={{ fontSize: '2rem' }}>
                        {stats.total}
                        </h2>
                        <span className="small text-muted">Documentos totales</span>
                    </div>
                    <div className="p-3 bg-warning bg-opacity-10 rounded-3 text-warning">
                        <FileText size={24} />
                    </div>
                    </div>

                    {/* PARTE INFERIOR: DETALLE (Procesados vs Pendientes) */}
                    <div className="pt-3 border-top d-flex justify-content-between align-items-center">
                    
                    {/* Procesados (Verde) */}
                    <div className="d-flex align-items-center gap-2">
                        <div className="bg-success bg-opacity-10 p-1 rounded-circle d-flex align-items-center justify-content-center" style={{width: 24, height: 24}}>
                            <CheckCircle size={14} className="text-success" />
                        </div>
                        <div className="d-flex flex-column" style={{ lineHeight: '1.2' }}>
                        <span className="fw-bold text-dark">{stats.procesados}</span>
                        <span className="text-muted text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>Listos</span>
                        </div>
                    </div>

                    {/* Separador Vertical */}
                    <div className="vr opacity-25" style={{ height: '25px' }}></div>

                    {/* Pendientes (Naranja/Amarillo) */}
                    <div className="d-flex align-items-center gap-2">
                        <div className="d-flex flex-column text-end" style={{ lineHeight: '1.2' }}>
                        <span className="fw-bold text-dark">{stats.pendientes}</span>
                        <span className="text-muted text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>Pendientes</span>
                        </div>
                        <div className="bg-warning bg-opacity-10 p-1 rounded-circle d-flex align-items-center justify-content-center" style={{width: 24, height: 24}}>
                            <Clock size={14} className="text-warning" />
                        </div>
                    </div>

                    </div>
                </Card>
            </div>

            <div className="col-md-6 col-lg-3">
                 <Card className="h-100 border-start border-4 border-danger">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Estado Sistema</p>
                            <h2 className="fw-bold text-dark mb-0">{estadisticas.errores === 0 ? 'Óptimo' : 'Atención'}</h2>
                        </div>
                        <div className={`p-2 rounded ${estadisticas.errores === 0 ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                            <Activity size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-muted">
                        Uptime: 99.9%
                    </div>
                </Card>
            </div>
        </div>

        <div className="row g-4">
            
            {/* DOCKER STATUS SECTION */}
            <div className="col-xl-8">
                <div className="card h-100 border-0 shadow-sm rounded-4">
                    <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                        <h5 className="fw-bold m-0 d-flex align-items-center gap-2">
                            <Server size={20} className="text-primary" />
                            Infraestructura Docker
                        </h5>
                        <div className="d-flex gap-2">
                            <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-success" style={{width: 8, height: 8}}></div> 
                                {runningCount} Running
                            </span>
                            <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-danger" style={{width: 8, height: 8}}></div> 
                                {stoppedCount} Stopped
                            </span>
                        </div>
                    </div>
                    
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4 py-3 text-uppercase text-muted small fw-bold">Contenedor</th>
                                    <th className="px-4 py-3 text-uppercase text-muted small fw-bold">Imagen</th>
                                    <th className="px-4 py-3 text-uppercase text-muted small fw-bold">Estado</th>
                                    <th className="px-4 py-3 text-uppercase text-muted small fw-bold">Puertos</th>
                                    <th className="px-4 py-3 text-uppercase text-muted small fw-bold">Recursos</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dockerContainers.map((c) => (
                                    <tr key={c.id}>
                                        <td className="px-4">
                                            <div className="d-flex align-items-center gap-2">
                                                <Box size={16} className="text-muted" />
                                                <span className="fw-medium font-monospace text-truncate" style={{maxWidth: '150px'}} title={c.name}>
                                                    {c.name.replace('dscience-', '')}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 text-muted small text-truncate" style={{maxWidth: '120px'}} title={c.image}>
                                            {c.image}
                                        </td>
                                        <td className="px-4">
                                            {/* CORRECCIÓN 4: Usamos el componente StatusBadge */}
                                            <StatusBadge status={c.status} />
                                        </td>
                                        <td className="px-4 font-monospace small text-muted text-truncate" style={{maxWidth: '120px'}}>
                                            {c.port}
                                        </td>
                                        <td className="px-4">
                                            {c.status === 'running' ? (
                                                <div className="d-flex flex-column" style={{width: '100px'}}>
                                                    <div className="d-flex justify-content-between small text-muted mb-1">
                                                        <span>CPU</span>
                                                        <span>{c.cpu}</span>
                                                    </div>
                                                    <div className="progress" style={{height: '4px'}}>
                                                        <div 
                                                            className="progress-bar bg-info" 
                                                            style={{width: `${Math.min(parseFloat(c.cpu) * 5, 100)}%`}}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ) : <span className="text-muted small">-</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-3 bg-light border-top text-center">
                        <button 
                            onClick={fetchDockerStats}
                            disabled={dockerLoading}
                            className="btn btn-link text-decoration-none text-muted small d-flex align-items-center justify-content-center gap-2"
                        >
                            <RefreshCw size={14} className={dockerLoading ? "spin-animation" : ""} /> 
                            {dockerLoading ? "Actualizando..." : "Actualizar estado de contenedores"}
                        </button>
                    </div>
                </div>
            </div>

            {/* USERS QUICK VIEW */}
            <div className="col-xl-4">
                <Card className="h-100">
                     <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold m-0 d-flex align-items-center gap-2">
                            <Shield size={20} className="text-success" />
                            Últimos Usuarios
                        </h5>
                        <button className="btn btn-sm btn-outline-primary">Ver todos</button>
                    </div>

                    <div className="d-flex flex-column gap-3">
                        {loading ? (
                            <p className="text-center text-muted">Cargando...</p>
                        ) : usuarios.slice(0, 5).map((u) => (
                            <div key={u._id} className="d-flex align-items-center gap-3 p-2 rounded hover-bg-light border-bottom border-light">
                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-2 d-flex align-items-center justify-content-center" style={{width: 40, height: 40}}>
                                    <Users size={20} />
                                </div>
                                <div className="flex-grow-1">
                                    <h6 className="mb-0 fw-bold fs-6">{u.nombre}</h6>
                                    <span className="text-muted small d-block">{u.email}</span>
                                </div>
                                <span className="badge bg-light text-dark border">
                                    {u.rol}
                                </span>
                            </div>
                        ))}
                         {usuarios.length === 0 && !loading && (
                            <div className="text-center py-4 text-muted">
                                No hay usuarios recientes.
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>

      </div>
      <style>{`
        .fit-content { width: fit-content; }
        .hover-bg-light:hover { background-color: #f8f9fa; }
        
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .spin-animation {
            animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default Admin;