import { useState, useEffect } from "react";
import "../Style.css";

function Admin_usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState({ nombre: "", email: "", rol: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch inicial de usuarios y roles
  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:3000/api/usuarios");
        if (!res.ok) throw new Error("Error al obtener usuarios.");
        const data = await res.json();
        setUsuarios(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchRoles = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/usuarios/roles");
        if (!res.ok) throw new Error("Error al obtener roles.");
        const data = await res.json();
        setRoles(data);
      } catch (err) {
        console.error("Error cargando roles:", err);
      }
    };

    fetchUsuarios();
    fetchRoles();
  }, []);

  // Agregar nuevo usuario
  const handleAgregar = async (e) => {
    e.preventDefault();
    setError(null);
    const { nombre, email, rol } = nuevoUsuario;
    if (!nombre || !email || !rol) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoUsuario),
      });
      if (!res.ok) throw new Error("Error al agregar usuario.");

      const nuevo = await res.json();
      setUsuarios((prev) => [...prev, nuevo]);
      setNuevoUsuario({ nombre: "", email: "", rol: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  // Eliminar usuario
  const handleEliminar = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario?")) return;

    try {
      const res = await fetch(`http://localhost:3000/api/usuarios/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Error al eliminar usuario.");
      setUsuarios((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="adminUs_componente_container">
      <div className="adminUs_componente_header mb-4">
        <h2 className="fw-bold text-dark">👥 Administración de Usuarios y Roles</h2>
        <p className="text-muted">Gestiona las cuentas, permisos y roles del sistema.</p>
      </div>

      {/* Errores */}
      {error && (
        <div className="alert alert-danger py-2 mb-3 text-center">{error}</div>
      )}

      {/* Tabla de usuarios */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Usuarios Registrados</h5>
          <span className="badge bg-light text-dark">
            Total: {usuarios.length}
          </span>
        </div>

        <div className="card-body">
          {loading ? (
            <p className="text-center text-secondary">Cargando usuarios...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle adminUs_componente_table">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Creado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u._id}>
                      <td className="text-muted small">{u._id}</td>
                      <td>{u.nombre}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className="badge bg-secondary">
                          {roles.find((r) => r.id === u.rol)?.nombre || u.rol}
                        </span>
                      </td>
                      <td>
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm adminUs_componente_btn_delete"
                          onClick={() => handleEliminar(u._id)}
                        >
                          🗑 Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {usuarios.length === 0 && (
                <p className="text-center text-muted mt-3">
                  No hay usuarios registrados.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Formulario agregar */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-light border-bottom">
          <h6 className="mb-0 fw-bold">Agregar nuevo usuario</h6>
        </div>
        <div className="card-body">
          <form onSubmit={handleAgregar} className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control adminUs_componente_input"
                value={nuevoUsuario.nombre}
                onChange={(e) =>
                  setNuevoUsuario({ ...nuevoUsuario, nombre: e.target.value })
                }
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control adminUs_componente_input"
                value={nuevoUsuario.email}
                onChange={(e) =>
                  setNuevoUsuario({ ...nuevoUsuario, email: e.target.value })
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Rol</label>
              <select
                className="form-select adminUs_componente_select"
                value={nuevoUsuario.rol}
                onChange={(e) =>
                  setNuevoUsuario({ ...nuevoUsuario, rol: e.target.value })
                }
              >
                <option value="">Seleccionar rol...</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-1 d-grid">
              <button
                type="submit"
                className="btn adminUs_componente_btn_add"
                title="Agregar usuario"
              >
                ➕
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Admin_usuarios;
