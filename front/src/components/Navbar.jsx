import { NavLink, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Style.css";

function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isPublicHome = location.pathname === "/";
  const isLogin = location.pathname === "/login";

  const internalLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/pacientes", label: "Pacientes" },
    { to: "/reportes", label: "Reportes" },
    { to: "/admin", label: "Administración" },
  ];

  return (
    <nav className={`navbar navbar-expand-lg smnn-navbar ${scrolled ? "smnn-navbar--scrolled" : ""}`}>
      <div className="container-fluid px-4">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <span className="brand-badge">⚕️</span> <span>D-Science</span>
        </Link>

        <button
          className="navbar-toggler custom-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Abrir navegación"
        >
          <span className="custom-burger"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            {isPublicHome && (
              <li className="nav-item">
                <NavLink to="/login" className="nav-link nav-cta">Iniciar sesión</NavLink>
              </li>
            )}

            {isLogin && (
              <li className="nav-item">
                <NavLink to="/" className="nav-link">Inicio</NavLink>
              </li>
            )}

            {!isPublicHome && !isLogin && internalLinks.map(({ to, label }) => (
              <li className="nav-item" key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `nav-link nav-link-underline ${isActive ? "active" : ""}`
                  }
                  end
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
