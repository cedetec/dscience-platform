import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Save,
  Edit2,
  Key,
  X
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
  </div>
);

const Badge = ({ children, role }) => {
  const styles = {
    'admin': { bg: '#e0e7ff', text: '#4338ca', icon: Shield },
    'editor': { bg: '#dcfce7', text: '#15803d', icon: User },
    'viewer': { bg: '#f3f4f6', text: '#4b5563', icon: Users },
    'default': { bg: '#f3f4f6', text: '#4b5563', icon: User }
  };
  
  let type = 'default';
  const r = (role || '').toString().toLowerCase();
  if (r.includes('admin')) type = 'admin';
  else if (r.includes('edit')) type = 'editor';
  else if (r.includes('view') || r.includes('lec') || r.includes('visit')) type = 'viewer';

  const style = styles[type];
  const Icon = style.icon;

  return (
    <span className="badge rounded-pill fw-medium px-2 py-1 d-flex align-items-center gap-1 fit-content" style={{ backgroundColor: style.bg, color: style.text, width: 'fit-content' }}>
      <Icon size={12} />
      {children}
    </span>
  );
};

const getToken = () => localStorage.getItem("token") || "";

function Admin_usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  
  // Estado del formulario
  const [formData, setFormData] = useState({ id: null, nombre: "", email: "", rol: "", password: "" });
  const nameInput = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  


  // 1. Cargar Datos
  const cargarDatos = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const resRoles = await fetch(`${API_BASE_URL}/usuarios/roles`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!resRoles.ok) throw new Error("Fallo API Roles"); 
      const dataRoles = await resRoles.json();
      setRoles(dataRoles);

      const resUsers = await fetch(`${API_BASE_URL}/usuarios`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!resUsers.ok) throw new Error("Fallo API Usuarios");
      const dataUsers = await resUsers.json();
      setUsuarios(dataUsers);

    } catch {
      setRoles([]);
      setUsuarios([]);
      setError("No se pudieron cargar los usuarios y roles. Actualiza la página o vuelve a iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // 2. Guardar (Crear o Editar)
  const handleGuardar = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    const { id, nombre, email, rol, password } = formData;
    if (!isEditing && !password.trim()) {
      setError("Escribe una contraseña para la cuenta nueva.");
      nameInput.current?.form.elements.namedItem("account-password").focus();
      return;
    }
    if (!nombre || !email || !rol) {
      setError("Nombre, email y rol son obligatorios.");
      return;
    }

    try {
      const url = isEditing ? `${API_BASE_URL}/usuarios/${id}` : `${API_BASE_URL}/usuarios`;
      const method = isEditing ? "PUT" : "POST";
      
      const payload = { nombre, email, rol };
      // Solo enviamos el password si lo escribieron
      if (password && password.trim() !== "") {
          payload.password = password;
      }

      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) throw new Error(isEditing ? "Error al actualizar usuario" : "Error al crear usuario");

      setSuccessMsg(isEditing ? "Usuario actualizado correctamente." : "Usuario creado correctamente.");
      resetForm();
      cargarDatos(); // Recargar la tabla
      setTimeout(() => setSuccessMsg(null), 3000);

    } catch (err) {
      setError(err.message);
    }
  };

  // 3. Preparar Edición
  const handleEditar = (usuario) => {
    setIsEditing(true);
    setFormData({
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol_id || "", 
        password: "" // Dejamos la contraseña en blanco por seguridad
    });
    nameInput.current?.focus();
  };

  // 4. Cancelar Edición
  const resetForm = () => {
    setIsEditing(false);
    setFormData({ id: null, nombre: "", email: "", rol: "", password: "" });
    setError(null);
  };

  // 5. Eliminar usuario
  const handleEliminar = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario de forma permanente?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      if (!res.ok) throw new Error("No se pudo eliminar el usuario");
      
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
      setSuccessMsg("Usuario eliminado.");
      setTimeout(() => setSuccessMsg(null), 3000);

    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = usuarios.filter(u => 
    u.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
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
            <p className="text-muted ms-1 mb-0">Gestiona accesos, roles y contraseñas de la plataforma.</p>
          </div>
        </div>

        {/* Notificaciones */}
        {error && (
            <div role="alert" className="alert alert-danger d-flex align-items-center gap-2 mb-4 rounded-3 border-0 shadow-sm animate-fade-in">
                <AlertCircle size={18} /> {error}
            </div>
        )}
        {successMsg && (
            <div className="alert alert-success d-flex align-items-center gap-2 mb-4 rounded-3 border-0 shadow-sm animate-fade-in">
                <CheckCircle size={18} /> {successMsg}
            </div>
        )}

        <div className="row g-4 align-items-start">
          
          {/* COLUMNA IZQUIERDA: LISTADO */}
          <div className="col-xl-8 col-lg-7">
            <Card className="h-100">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
                    <h5 className="fw-bold mb-0 text-dark">Usuarios Registrados</h5>
                    <div className="input-group" style={{ maxWidth: '300px' }}>
                        <span className="input-group-text bg-light border-end-0"><Search size={16} className="text-muted" /></span>
                        <input 
                            type="text" 
                            className="form-control bg-light border-start-0" 
                            placeholder="Buscar usuario..." 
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
                                <th className="py-3 px-3 text-muted small text-uppercase fw-bold border-bottom-0">Rol</th>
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
                                    const roleName = u.rol || roles.find((r) => String(r.id) === String(u.rol_id))?.nombre || "Desconocido";
                                    return (
                                        <tr key={u.id}>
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
                                                <div className="d-flex gap-2 justify-content-end">
                                                    <button
                                                        className="btn btn-sm btn-outline-primary border-0 bg-primary bg-opacity-10"
                                                        onClick={() => handleEditar(u)}
                                                        title="Editar usuario"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-outline-danger border-0 bg-danger bg-opacity-10 text-danger hover-danger"
                                                        onClick={() => handleEliminar(u.id)}
                                                        title="Eliminar usuario"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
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
          <div className="col-xl-4 col-lg-5">
            <Card className="account-editor">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="d-flex align-items-center gap-2">
                        {isEditing ? <Edit2 size={20} className="text-primary" /> : <UserPlus size={20} className="text-primary" />}
                        <h5 className="fw-bold mb-0 text-dark">
                            {isEditing ? "Editar usuario" : "Nuevo usuario"}
                        </h5>
                    </div>
                    {isEditing && (
                        <button className="btn btn-sm btn-light border" onClick={resetForm} title="Cancelar edición">
                            <X size={16} />
                        </button>
                    )}
                </div>
                
                <form onSubmit={handleGuardar} autoComplete="off">
                    <div className="mb-3">
                        <label htmlFor="account-name" className="form-label">Nombre completo</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><User size={16} className="text-muted"/></span>
                            <input
                                type="text" id="account-name" name="account-name"
                                ref={nameInput} autoComplete="off" required
                                className="form-control border-start-0 ps-0"
                                placeholder="Ej: Juan Pérez"
                                value={formData.nombre}
                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="account-email" className="form-label">Correo electrónico</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><Mail size={16} className="text-muted"/></span>
                            <input
                                type="email" id="account-email" name="account-email"
                                autoComplete="off" required
                                className="form-control border-start-0 ps-0"
                                placeholder="juan@ejemplo.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="account-password" className="form-label">Contraseña {isEditing && <span className="fw-normal text-secondary">(Dejar en blanco para no cambiar)</span>}</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><Key size={16} className="text-muted"/></span>
                            <input
                                type="password" id="account-password" name="account-password"
                                autoComplete="new-password" required={!isEditing}
                                className="form-control border-start-0 ps-0"
                                placeholder={isEditing ? "Nueva contraseña..." : "Asignar contraseña..."}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label htmlFor="account-role" className="form-label">Rol de acceso</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><Shield size={16} className="text-muted"/></span>
                            <select id="account-role" name="account-role"
                                required
                                className="form-select border-start-0 ps-0"
                                value={formData.rol}
                                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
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
                        className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <Save size={18} /> {isEditing ? "Guardar cambios" : "Guardar usuario"}
                    </button>
                </form>
            </Card>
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