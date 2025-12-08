import { useState, useEffect } from "react";
import "../../components/Style.css";

function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    totalUsuarios: 0,
    modelosEntrenados: 0,
    archivosSubidos: 0,
    errores: 0,
  });

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:3000/api/usuarios");
        if (!res.ok) throw new Error("Error al obtener usuarios");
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
        if (!res.ok) throw new Error("Error al obtener roles");
        const data = await res.json();
        setRoles(data);
      } catch (err) {
        console.error("Error cargando roles:", err);
      }
    };

    fetchUsuarios();
    fetchRoles();

    // fetch("http://localhost:3000/api/estadisticas")
    //   .then((res) => res.json())
    //   .then((data) => setEstadisticas(data))
    //   .catch(() => {
    //     // valores de fallback
    //     setEstadisticas({
    //       totalUsuarios: 12,
    //       modelosEntrenados: 8,
    //       archivosSubidos: 34,
    //       errores: 1,
    //     });
    //   });

  }, []);
  
  return (
    <div className="admin_componente_container container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h2 className="fw-bold text-dark mb-3">Panel de Administración</h2>
          <div 
                className="p-5 mb-5 rounded-3 shadow-sm text-white" 
                style={{ backgroundColor: '#112240' }}
                >
                <h1 className="fw-bold mb-3">Bienvenido al Laboratorio Virtual</h1>
                <p className="mb-0 text-light opacity-75" style={{ maxWidth: '700px' }}>
                    Seleccione un microservicio para comenzar su investigación.
                </p>
            </div>
        </div>
      </div>

      {/* Tarjetas de resumen */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card admin_componente_card shadow-sm border-0">
            <div className="card-body text-center">
              <h5 className="card-title text-primary">Usuarios</h5>
              <h2 className="fw-bold">{estadisticas.totalUsuarios}</h2>
              <p className="text-muted small">Registrados en el sistema</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card admin_componente_card shadow-sm border-0">
            <div className="card-body text-center">
              <h5 className="card-title text-success">Modelos</h5>
              <h2 className="fw-bold">{estadisticas.modelosEntrenados}</h2>
              <p className="text-muted small">Modelos entrenados</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card admin_componente_card shadow-sm border-0">
            <div className="card-body text-center">
              <h5 className="card-title text-warning">Archivos</h5>
              <h2 className="fw-bold">{estadisticas.archivosSubidos}</h2>
              <p className="text-muted small">Archivos procesados</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card admin_componente_card shadow-sm border-0">
            <div className="card-body text-center">
              <h5 className="card-title text-danger">Errores</h5>
              <h2 className="fw-bold">{estadisticas.errores}</h2>
              <p className="text-muted small">Detectados recientemente</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Usuarios Registrados</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Fecha creación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr key={u._id}>
                        <td>{u._id}</td>
                        <td>{u.nombre}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className="badge bg-secondary">{u.rol}</span>
                        </td>
                        <td>
                          {u.created_at
                            ? new Date(u.created_at).toLocaleDateString()
                            : "-"}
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;