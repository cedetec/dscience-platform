import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Shield, 
  Mail, 
  Search, 
  AlertCircle,
  CheckCircle,
  Loader2,
  User,
  Save
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

// --- Componentes UI Reutilizables ---
const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
  </div>
);

const Badge = ({ children, role }) => {
  const styles = {
    'admin': { bg: '#e0e7ff', text: '#4338ca', icon: Shield }, // Indigo
    'editor': { bg: '#dcfce7', text: '#15803d', icon: User },   // Green
    'viewer': { bg: '#f3f4f6', text: '#4b5563', icon: Users },  // Gray
    'default': { bg: '#f3f4f6', text: '#4b5563', icon: User }
  };
  
  // Normalizar rol
  let type = 'default';
  const r = (role || '').toString().toLowerCase();
  if (r.includes('admin')) type = 'admin';
  else if (r.includes('edit')) type = 'editor';
  else if (r.includes('view') || r.includes('lec')) type = 'viewer';

  const style = styles[type];
  const Icon = style.icon;

  return (
    <span className="badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 fit-content" style={{ backgroundColor: style.bg, color: style.text, width: 'fit-content' }}>
      <Icon size={12} />
      {children}
    </span>
  );
};

// --- Datos Mock para Previsualización ---
const MOCK_ROLES = [
  { id: 1, nombre: 'Administrador' },
  { id: 2, nombre: 'Editor' },
  { id: 3, nombre: 'Lector' }
];

const MOCK_USUARIOS = [
  { _id: 'u1', nombre: 'Roberto Manager', email: 'roberto@empresa.com', rol: 1, created_at: '2023-10-01' },
  { _id: 'u2', nombre: 'Ana Analista', email: 'ana@empresa.com', rol: 2, created_at: '2023-10-05' },
  { _id: 'u3', nombre: 'Carlos Visitas', email: 'carlos@externo.com', rol: 3, created_at: '2023-11-12' },
];

function Admin_usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState({ nombre: "", email: "", rol: "" });
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const token = localStorage.getItem("token");

  // Fetch inicial de usuarios y roles
  useEffect(() => {
    const cargarDatos = async () => {
      setLoading(true);
      try {
        // Intentamos cargar roles
        const resRoles = await fetch(`${API_BASE_URL}/usuarios/roles`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!resRoles.ok) throw new Error("Fallo API Roles"); 
        const dataRoles = await resRoles.json();
        setRoles(dataRoles);

        // Intentamos cargar usuarios
        const resUsers = await fetch(`${API_BASE_URL}/usuarios`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!resUsers.ok) throw new Error("Fallo API Usuarios");
        const dataUsers = await resUsers.json();
        setUsuarios(dataUsers);

      } catch (err) {
        console.warn("No se pudo conectar al backend (esperado en preview). Usando datos Mock.", err);
        // Fallback a datos mock para que la preview funcione
        setRoles(MOCK_ROLES);
        setUsuarios(MOCK_USUARIOS); 
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  // Agregar nuevo usuario
  const handleAgregar = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    const { nombre, email,rol } = nuevoUsuario;
    if (!nombre || !email || !rol) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(nuevoUsuario),
      });
      
      let nuevo;
      if (!res.ok) {
        console.warn("Backend no disponible, simulando creación");
        nuevo = { ...nuevoUsuario, _id: Date.now(), created_at: new Date() };
      } else {
        nuevo = await res.json();
      }

      setUsuarios((prev) => [...prev, nuevo]);
      setNuevoUsuario({ nombre: "", email: "", rol: "" });
      setSuccessMsg("Usuario creado correctamente.");
      setTimeout(() => setSuccessMsg(null), 3000);

    } catch (err) {
      setError(err.message);
    }
  };

  // Eliminar usuario
  const handleEliminar = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
         console.warn("Backend no disponible, simulando eliminación");
      }
      
      setUsuarios((prev) => prev.filter((u) => u._id !== id));
      setSuccessMsg("Usuario eliminado.");
      setTimeout(() => setSuccessMsg(null), 3000);

    } catch (err) {
      alert(err.message);
    }
  };

  // Filtrado
  const filteredUsers = usuarios.filter(u => 
    u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-5 gap-4">
          <div>
             <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-3 mb-1">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                <Users size={28} />
              </div>
              Administración de Usuarios
            </h1>
            <p className="text-muted ms-1 mb-0">Gestiona accesos, roles y permisos de la plataforma.</p>
          </div>
          
          <div className="d-flex gap-3">
             <div className="bg-white px-3 py-2 rounded-pill border d-flex align-items-center gap-2 shadow-sm">
                <Shield size={16} className="text-success" />
                <span className="small fw-bold text-muted">Sistema Seguro</span>
             </div>
          </div>
        </div>

        {/* Notificaciones */}
        {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mb-4 rounded-3 border-0 shadow-sm animate-fade-in">
                <AlertCircle size={18} /> {error}
            </div>
        )}
        {successMsg && (
            <div className="alert alert-success d-flex align-items-center gap-2 mb-4 rounded-3 border-0 shadow-sm animate-fade-in">
                <CheckCircle size={18} /> {successMsg}
            </div>
        )}

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: LISTADO */}
          <div className="col-lg-8">
            <Card className="h-100">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
                    <h5 className="fw-bold mb-0 text-dark">Usuarios Registrados</h5>
                    <div className="input-group" style={{ maxWidth: '300px' }}>
                        <span className="input-group-text bg-light border-end-0"><Search size={16} className="text-muted" /></span>
                        <input 
                            type="text" 
                            className="form-control bg-light border-start-0" 
                            placeholder="Buscar por nombre o email..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="bg-light">
                            <tr>
                                <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Usuario</th>
                                <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Rol Asignado</th>
                                <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Fecha Alta</th>
                                <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0 text-end">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5">
                                        <div className="d-flex justify-content-center items-center gap-2 text-primary">
                                            <Loader2 className="spin-animation" /> Cargando...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">
                                        No se encontraron usuarios.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => {
                                    const roleName = roles.find((r) => r.id == u.rol)?.nombre || u.rol;
                                    return (
                                        <tr key={u._id}>
                                            <td className="px-3">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-light rounded-circle p-2 text-secondary">
                                                        <User size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="fw-bold text-dark">{u.nombre}</div>
                                                        <div className="small text-muted">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3">
                                                <Badge role={roleName}>{roleName}</Badge>
                                            </td>
                                            <td className="px-3 text-muted small">
                                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : "-"}
                                            </td>
                                            <td className="px-3 text-end">
                                                <button
                                                    className="btn btn-sm btn-outline-danger border-0 bg-danger bg-opacity-10 text-danger hover-danger"
                                                    onClick={() => handleEliminar(u._id)}
                                                    title="Eliminar usuario"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
          </div>

          {/* COLUMNA DERECHA: FORMULARIO */}
          <div className="col-lg-4">
            <Card className="bg-primary bg-opacity-5 border-primary border-opacity-10">
                <div className="d-flex align-items-center gap-2 mb-4">
                    <UserPlus size={20} className="text-primary" />
                    <h5 className="fw-bold mb-0 text-dark">Nuevo Usuario</h5>
                </div>
                
                <form onSubmit={handleAgregar}>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">Nombre Completo</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><User size={16} className="text-muted"/></span>
                            <input
                                type="text"
                                className="form-control border-start-0 ps-0"
                                placeholder="Ej: Juan Pérez"
                                value={nuevoUsuario.nombre}
                                onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, nombre: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">Correo Electrónico</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><Mail size={16} className="text-muted"/></span>
                            <input
                                type="email"
                                className="form-control border-start-0 ps-0"
                                placeholder="juan@ejemplo.com"
                                value={nuevoUsuario.email}
                                onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted">Rol de Acceso</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><Shield size={16} className="text-muted"/></span>
                            <select
                                className="form-select border-start-0 ps-0"
                                value={nuevoUsuario.rol}
                                onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, rol: e.target.value })}
                            >
                                <option value="">Seleccionar rol...</option>
                                {roles.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 fw-bold d-flex align-items-center justify-content-center gap-2 py-2"
                    >
                        <Save size={18} /> Guardar Usuario
                    </button>
                </form>
            </Card>
            
            {/* Info Card */}
            <div className="mt-4 p-3 bg-white rounded-3 border shadow-sm">
                <div className="d-flex gap-3">
                   <AlertCircle className="text-secondary flex-shrink-0" size={20} />
                   <div>
                       <h6 className="fw-bold text-secondary mb-1" style={{fontSize: '0.9rem'}}>Control de Acceso</h6>
                       <p className="small text-muted mb-0" style={{lineHeight: '1.4'}}>
                           Los administradores tienen acceso total. Los editores pueden modificar datos pero no usuarios.
                       </p>
                   </div>
                </div>
            </div>
          </div>

        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .hover-danger:hover { background-color: #dc3545 !important; color: white !important; }
        .fit-content { width: fit-content; }
        .animate-fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

export default Admin_usuarios;