import React, { useState, useEffect } from "react";
import { 
  Users, 
  Box, // Para modelos/contenedores
  FileText, 
  AlertTriangle, 
  Activity, // Para estado del sistema
  Server, // Para Docker
  Cpu, 
  Globe,
  Clock,
  CheckCircle,
  XCircle,
  PlayCircle,
  StopCircle,
  RefreshCw,
  Terminal,
  Shield
} from 'lucide-react';

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "", noPadding = false }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px', overflow: 'hidden' }}>
    <div className={`card-body ${noPadding ? 'p-0' : 'p-4'}`}>
      {children}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const isRunning = status === 'running' || status === 'active';
  return (
    <span className={`badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 fit-content ${isRunning ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`} style={{ width: 'fit-content' }}>
      {isRunning ? <PlayCircle size={10} /> : <StopCircle size={10} />}
      {status.toUpperCase()}
    </span>
  );
};

// --- Mock Data para Docker (Simulación) ---
const MOCK_DOCKER_STATS = [
  { id: 'c1', name: 'api-gateway', image: 'nginx:alpine', status: 'running', port: '80:80', cpu: '0.5%', mem: '12 MB', uptime: '4d 2h' },
  { id: 'c2', name: 'auth-service', image: 'node:18-alpine', status: 'running', port: '3000:3000', cpu: '2.1%', mem: '145 MB', uptime: '4d 2h' },
  { id: 'c3', name: 'ingestion-worker', image: 'python:3.9-slim', status: 'running', port: '-', cpu: '15.4%', mem: '450 MB', uptime: '2h 15m' },
  { id: 'c4', name: 'model-trainer', image: 'tensorflow/tf:latest-gpu', status: 'exited', port: '-', cpu: '0.0%', mem: '0 MB', uptime: '-' },
  { id: 'c5', name: 'postgres-db', image: 'postgres:15', status: 'running', port: '5432:5432', cpu: '1.2%', mem: '210 MB', uptime: '15d' },
];

function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [dockerContainers, setDockerContainers] = useState(MOCK_DOCKER_STATS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Estadísticas (Simuladas si falla el fetch)
  const [estadisticas, setEstadisticas] = useState({
    totalUsuarios: 12,
    modelosEntrenados: 8,
    archivosSubidos: 156,
    errores: 0,
    systemHealth: '98%'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Intentar conectar al backend real
        const resUsers = await fetch("http://localhost:3000/api/usuarios");
        if (resUsers.ok) {
            const dataUsers = await resUsers.json();
            setUsuarios(dataUsers);
            setEstadisticas(prev => ({...prev, totalUsuarios: dataUsers.length}));
        } else {
             // Fallback Mock Data para Usuarios
             setUsuarios([
                { _id: '1', nombre: 'Admin Master', email: 'admin@sys.com', rol: 'Admin', created_at: new Date().toISOString() },
                { _id: '2', nombre: 'Data Scientist 1', email: 'ds1@sys.com', rol: 'Editor', created_at: new Date().toISOString() },
             ]);
        }

        // Simular carga de Docker real aquí si tuvieras un endpoint
        // const resDocker = await fetch("http://localhost:3000/api/docker/status"); ...

      } catch (err) {
        setError("Modo Offline: Visualizando datos simulados.");
        console.warn(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header & Welcome Banner */}
        <div className="row mb-5">
            <div className="col-12">
                <div className="d-flex justify-content-between align-items-end mb-3">
                    <h2 className="fw-bold text-dark mb-0">Panel de Control</h2>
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
                        <div className="d-flex gap-3">
                            <button className="btn btn-success fw-bold px-4">
                                <Activity size={18} className="me-2" /> Ver Logs
                            </button>
                            <button className="btn btn-outline-light px-4">
                                Documentación API
                            </button>
                        </div>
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
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Data Ingestada</p>
                            <h2 className="fw-bold text-dark mb-0">{estadisticas.archivosSubidos}</h2>
                        </div>
                        <div className="p-2 bg-warning bg-opacity-10 rounded text-warning">
                            <FileText size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-muted">
                        Archivos procesados correctamente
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
                <Card className="h-100" noPadding>
                    <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                        <h5 className="fw-bold m-0 d-flex align-items-center gap-2">
                            <Server size={20} className="text-primary" />
                            Infraestructura Docker
                        </h5>
                        <div className="d-flex gap-2">
                             <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-success" style={{width: 8, height: 8}}></div> 
                                4 Running
                             </span>
                             <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-danger" style={{width: 8, height: 8}}></div> 
                                1 Stopped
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
                                                <span className="fw-medium font-monospace">{c.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 text-muted small">{c.image}</td>
                                        <td className="px-4">
                                            <StatusBadge status={c.status} />
                                        </td>
                                        <td className="px-4 font-monospace small text-muted">{c.port}</td>
                                        <td className="px-4">
                                            {c.status === 'running' ? (
                                                <div className="d-flex flex-column" style={{width: '100px'}}>
                                                    <div className="d-flex justify-content-between small text-muted mb-1">
                                                        <span>CPU</span>
                                                        <span>{c.cpu}</span>
                                                    </div>
                                                    <div className="progress" style={{height: '4px'}}>
                                                        <div className="progress-bar bg-info" style={{width: parseFloat(c.cpu) * 5 + '%'}}></div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-muted small">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-3 bg-light border-top text-center">
                        <button className="btn btn-link text-decoration-none text-muted small d-flex align-items-center justify-content-center gap-2">
                            <RefreshCw size={14} /> Actualizar estado de contenedores
                        </button>
                    </div>
                </Card>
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
      `}</style>
    </div>
  );
}

export default Admin;