import { clearDscienceAuth } from "../../services/dscienceAuthBridge";
import React, { useState, useEffect, useCallback } from "react";
import { 
  Users, Box, FileText, Activity, Server, Clock, 
  PlayCircle, StopCircle, RefreshCw, Shield
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN DE API
// ==========================================
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

const Card = ({ children, className = "", noPadding = false }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px', overflow: 'hidden' }}>
    <div className={`card-body ${noPadding ? 'p-0' : 'p-4'}`}>
      {children}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const s = status ? status.toLowerCase() : 'unknown';
  const isRunning = s === 'running' || s === 'active';
  
  return (
    <span className={`badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 fit-content ${isRunning ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`} style={{ width: 'fit-content' }}>
      {isRunning ? <PlayCircle size={10} /> : <StopCircle size={10} />}
      {isRunning ? "Activo" : s === "exited" ? "Detenido" : s}
    </span>
  );
};

function Admin({ onUsers }) {
  const [usuarios, setUsuarios] = useState([]);
  const [dockerContainers, setDockerContainers] = useState([]); 
  const [loading, setLoading] = useState(false); 
  const [dockerError, setDockerError] = useState(false);
  const [sampleTime, setSampleTime] = useState(null);
  const [dockerLoading, setDockerLoading] = useState(false); 

  const [estadisticas, setEstadisticas] = useState({
    totalUsuarios: 0, modelosEntrenados: 0, archivosSubidos: 0, errores: 0, systemHealth: 'Óptimo'
  });

  const [stats, setFileStats] = useState({
    total: 0,
    procesados: 0,
    pendientes: 0
  });


  const authFetch = useCallback(async (url, options = {}) => {
    const token = localStorage.getItem("token");

    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    if (res.status === 401) {
      console.error("No autenticado o token expirado");
      clearDscienceAuth();
      window.location.href = "/login";
    }

    return res;
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const resUsers = await authFetch(`${API_BASE_URL}/usuarios`);

        if (resUsers.ok) {
          const dataUsers = await resUsers.json();
          setUsuarios(dataUsers);
          setEstadisticas(prev => ({ ...prev, totalUsuarios: dataUsers.length }));
        } else {
          console.error("Error al obtener usuarios:", resUsers.status);
        }
      } catch (err) {
        console.error("Error al cargar usuarios", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [authFetch]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await authFetch(`${API_BASE_URL}/ingesta/stats`);

        if (!res.ok) {
          console.error("Error al obtener stats de archivos:", res.status);
          return;
        }

        const data = await res.json();
        if (data.ok) {
          setFileStats(data.stats);
        }
      } catch (error) {
        console.error("Error cargando stats de archivos", error);
      }
    };

    fetchStats();
  }, [authFetch]);

  useEffect(() => {
    const fetchModelStats = async () => {
      try {
        const res = await authFetch(`${API_BASE_URL}/modelos/stats`);

        if (!res.ok) {
          console.error("Error al obtener stats de modelos:", res.status);
          return;
        }

        const data = await res.json();

        if (data.ok) {
          setEstadisticas(prev => ({
            ...prev,
            modelosEntrenados: data.stats.total
          }));
        }
      } catch (error) {
        console.error("Error cargando stats de modelos", error);
      }
    };

    fetchModelStats();
  }, [authFetch]);

  const fetchDockerStats = useCallback(async () => {
    setDockerLoading(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/infra/docker-stats`);
      if (!res.ok) throw new Error("Monitor no disponible");
      const result = await res.json();
      if (!result.ok || !Array.isArray(result.data)) throw new Error("Respuesta incompleta");
      setDockerContainers(result.data);
      setSampleTime(new Date(result.timestamp).toLocaleTimeString("es-CL"));
      setDockerError(false);
    } catch {
      setDockerContainers([]);
      setSampleTime(null);
      setDockerError(true);
    } finally {
      setDockerLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchDockerStats();
    const interval = setInterval(fetchDockerStats, 10000);
    return () => clearInterval(interval);
  }, [fetchDockerStats]);

  const runningCount = dockerContainers.filter(c => c.status === 'running').length;
  const stoppedCount = dockerContainers.filter(c => c.status !== 'running').length;
  const monitored = sampleTime && dockerContainers.length > 0;
  const healthy = monitored && stoppedCount === 0;

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-4">
          <h1 className="h2 fw-bold mb-0">Resumen de investigación</h1>
          <span className="text-muted small d-flex align-items-center gap-1">
            <Clock size={14} /> Docker · {sampleTime || "Sin lectura"}
          </span>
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
                    <div className="mt-3 small text-muted d-flex align-items-center gap-1">
                        <Activity size={12} /> Actualizado en tiempo real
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
                        Registrados en el sistema
                    </div>  
                </Card>
            </div>

          <div className="col-md-6 col-lg-3">
                <Card className="h-100 border-start border-4 border-warning">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Archivos cargados</p>
                            <h2 className="fw-bold text-dark mb-0">{stats.total}</h2>
                        </div>
                        <div className="p-2 bg-warning bg-opacity-10 rounded text-warning">
                            <FileText size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-muted">
                        Documentos en el sistema
                    </div>
                </Card>
            </div>

            <div className="col-md-6 col-lg-3">
                 <Card className="h-100 border-start border-4 border-danger">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-uppercase text-muted small fw-bold mb-1">Estado del sistema</p>
                            <h2 className="fw-bold text-dark mb-0">{!monitored ? 'Sin datos' : healthy ? 'Activo' : 'Atención'}</h2>
                        </div>
                        <div className={`p-2 rounded ${healthy ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`}>
                            <Activity size={24} />
                        </div>
                    </div>
                    <div className="mt-3 small text-muted">
                        Monitoreo de servicios
                    </div>
                </Card>
            </div>
        </div>

        <div className="row g-4">
            {/* DOCKER STATUS SECTION */}
            <div className="col-xl-8">
                <div className="card h-100 border-0 shadow-sm rounded-4">
                    <div className="p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <h5 className="fw-bold m-0 d-flex align-items-center gap-2">
                            <Server size={20} className="text-primary" />
                            Infraestructura Docker
                        </h5>
                        {sampleTime && <div className="d-flex gap-2">
                            <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-success" style={{width: 8, height: 8}}></div> 
                                {runningCount} activos
                            </span>
                            <span className="badge bg-light text-dark border d-flex align-items-center gap-1">
                                <div className="rounded-circle bg-danger" style={{width: 8, height: 8}}></div> 
                                {stoppedCount} inactivos
                            </span>
                        </div>}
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
                                {dockerContainers.length > 0 ? (
                                    dockerContainers.map((c) => (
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
                                                            <span>{c.cpu || "—"}</span>
                                                        </div>
                                                        <div className="progress" style={{height: '4px'}}>
                                                            <div 
                                                                className="progress-bar bg-info" 
                                                                style={{width: `${Math.min(parseFloat(c.cpu) || 0, 100)}%`}}
                                                            ></div>
                                                        </div>
                                                        <small className="text-muted">RAM {c.mem || "—"}</small>
                                                    </div>
                                                ) : <span className="text-muted small">-</span>}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-4 text-muted">
                                            {dockerError ? 'No se pudo consultar el monitor. Vuelve a intentarlo en unos segundos.' : dockerLoading ? 'Consultando servicios…' : 'No hay servicios de D-Science registrados.'}
                                        </td>
                                    </tr>
                                )}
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
                        {onUsers && <button className="btn btn-sm btn-outline-primary" onClick={onUsers}>Ver todos</button>}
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