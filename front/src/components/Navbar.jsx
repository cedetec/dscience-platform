/**
 * @file Navbar.jsx
 * @brief Barra de navegación principal del sistema D-Science.
 * * Este componente maneja la navegación pública y privada.
 * * Oculta el botón de Login cuando el usuario ya ha accedido a las rutas internas.
 */

import { NavLink, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Style.css"; 

/**
 * @class Navbar
 * @brief Componente visual de navegación.
 * @returns {JSX.Element} El elemento de navegación renderizado.
 */
function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Define qué rutas se consideran "Públicas" (donde se ve el botón Login)
  const publicPaths = ["/", "/login", "/features", "/docs"];
  const isPublicPage = publicPaths.includes(location.pathname);

  // Enlaces Públicos
  const publicLinks = [
    { to: "/features", label: "Características" },
    { to: "/docs", label: "Documentación" },
  ];

  // Enlaces Internos (Dashboard)
  const internalLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/pacientes", label: "Pacientes" },
    { to: "/reportes", label: "Reportes" },
    { to: "/admin", label: "Administración" },
  ];

  const linksToShow = isPublicPage ? publicLinks : internalLinks;

  return (
    <nav className={`navbar navbar-expand-lg smnn-navbar fixed-top ${scrolled ? "smnn-navbar--scrolled" : ""}`}>
      <div className="container-fluid px-4">
        
        {/* GRUPO IZQUIERDO: LOGIN (Condicional) + LOGO */}
        <div className="left-group">
            
            {/* 1. Botón Login: Solo se muestra si es página pública */}
            {isPublicPage && (
              <Link to="/login" className="btn-login-nav">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Login</span>
              </Link>
            )}

            {/* 2. Logo dscience: Se desplaza a la derecha si no hay botón de login */}
            <Link 
              className="brand-link" 
              to="/"
              style={{ marginLeft: isPublicPage ? '0' : '1.5rem', transition: 'margin 0.3s ease' }}
            >
                <div className="brand-icon-box">d</div>
                <span className="brand-text">dscience</span>
            </Link>
        </div>

        {/* Botón Hamburguesa (Móvil) */}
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

        {/* GRUPO DERECHO: LINKS */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            {linksToShow.map(({ to, label }) => (
              <li className="nav-item" key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `nav-link nav-link-custom ${isActive ? "active" : ""}`
                  }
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