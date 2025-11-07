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
          <Link className="nav-link" to="/login">Iniciar sesión</Link>
        </li>
      </>
    );
  }
  // Página de login
  else if (location.pathname === "/login") {
    menuItems = (
      <>
        <li className="nav-item">
          <Link className="nav-link" to="/">Inicio</Link>
        </li>
      </>
    );
  }
  // Otras rutas (área interna)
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
    <nav className="navbar navbar-expand-lg smnn-navbar shadow-sm">
      <div className="container-fluid px-4">
        <Link className="navbar-brand fw-bold" to="/">
          ⚕️ SMNN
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
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {menuItems}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
