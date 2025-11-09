import { useState, useEffect } from "react";
import "./Style.css";

function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState("");
  const [nuevoCorreo, setNuevoCorreo] = useState("");
  const [nuevoRol, setNuevoRol] = useState("");
  const [roles, setRoles] = useState([]);

  // Cargar usuarios al inicio
  useEffect(() => {
    fetch("http://localhost:3000/api/usuarios")
      .then((res) => res.json())
      .then(setUsuarios);
  }, []);

  useEffect(() => {
    fetch("http://localhost:3000/api/usuarios/roles")
      .then((res) => res.json())
      .then(setRoles);
  }, []);

  const handleAgregar = async (e) => {
    e.preventDefault();
    if (!nuevoUsuario || !nuevoRol) return;

    const res = await fetch("http://localhost:3000/api/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: nuevoUsuario, email: nuevoCorreo, rol: nuevoRol }),
    });
    const nuevo = await res.json();
    setUsuarios([...usuarios, nuevo]);
    setNuevoUsuario("");
    setNuevoRol("");
  };

  const handleEliminar = async (id) => {
    await fetch(`http://localhost:3000/api/usuarios/${id}`, { method: "DELETE" });
    setUsuarios(usuarios.filter((u) => u._id !== id));
  };

  return (
    <div className="admin-container">
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">Panel de Administración</span>
        </div>
      </nav>

      <div className="container">
        <h3>Usuarios Registrados</h3>
        <table className="table table-striped">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>email</th><th>Rol</th><th>Create at</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u._id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.email}</td>
                <td>{u.rol}</td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(u._id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <form onSubmit={handleAgregar} className="row g-3 mt-4">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Nombre"
              value={nuevoUsuario}
              onChange={(e) => setNuevoUsuario(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Correo Electrónico"
              value={nuevoUsuario}
              onChange={(e) => setNuevoCorreo(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={nuevoRol}
              onChange={(e) => setNuevoRol(e.target.value)}
            >
              <option value="">Seleccionar Rol...</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <button type="submit" className="btn btn-success w-100">
              Agregar
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default Admin;
