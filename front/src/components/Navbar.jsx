import { Link, useLocation } from "react-router-dom";
import "./Style.css";

function Navbar() {
  const location = useLocation();

  let menuItems;

  // Página de inicio "/"
  if (location.pathname === "/") {
    menuItems = (
      <>
        <li className="nav-item">
          <Link className="nav-link" to="/Login">Login</Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/prediccion-estancia">Predicción Estancia</Link>
        </li>
      </>
    );
  } 
  // Página Login "/Login"
  else if (location.pathname === "/login") {
    menuItems = (
      <>
        <li className="nav-item">
          <Link className="nav-link" to="/">Inicio</Link>
        </li>
      </>
    );
  } 
  // Todas las demás rutas
  else {
    menuItems = (
      <>
        <li className="nav-item"><Link className="nav-link" to="/dashboard">Dashboard</Link></li>
        <li className="nav-item"><Link className="nav-link" to="/establecimientos">Establecimientos</Link></li>
        <li className="nav-item"><Link className="nav-link" to="/pacientes">Pacientes</Link></li>
        <li className="nav-item"><Link className="nav-link" to="/honas">Honas</Link></li>
        <li className="nav-item"><Link className="nav-link" to="/reportes">Reportes</Link></li>
        <li className="nav-item"><Link className="nav-link" to="/admin">Administración</Link></li>
      </>
    );
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        {/* Marca cambia según ruta */}
        <Link className="navbar-brand" to="/">
          ⚕️ Tesis SSMN
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {menuItems}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
