// components/Admin.jsx
import { useState } from "react";
import "./Style.css";

function Admin() {
  // Datos de prueba
  const [usuarios, setUsuarios] = useState([
    { id: 1, nombre: "Juan Pérez", rol: "Médico" },
    { id: 2, nombre: "Ana López", rol: "Enfermera" },
    { id: 3, nombre: "Carlos Díaz", rol: "Administrador" },
  ]);

  const [nuevoUsuario, setNuevoUsuario] = useState("");
  const [nuevoRol, setNuevoRol] = useState("");

  // Agregar usuario
  const handleAgregar = (e) => {
    e.preventDefault();
    if (nuevoUsuario.trim() === "" || nuevoRol.trim() === "") return;
    const nuevo = {
      id: usuarios.length + 1,
      nombre: nuevoUsuario,
      rol: nuevoRol,
    };
    setUsuarios([...usuarios, nuevo]);
    setNuevoUsuario("");
    setNuevoRol("");
  };

  // Eliminar usuario
  const handleEliminar = (id) => {
    setUsuarios(usuarios.filter((u) => u.id !== id));
  };

  return (
    <div className="admin-container">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">Panel de Administración</span>
        </div>
      </nav>

      <div className="container">
        {/* Tabla de usuarios */}
        <h3 className="mb-3">Usuarios Registrados</h3>
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.rol}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2">Editar</button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleEliminar(u.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Formulario agregar usuario */}
        <h3 className="mt-4">Agregar Usuario</h3>
        <form onSubmit={handleAgregar} className="row g-3">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Nombre"
              value={nuevoUsuario}
              onChange={(e) => setNuevoUsuario(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Rol"
              value={nuevoRol}
              onChange={(e) => setNuevoRol(e.target.value)}
            />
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
