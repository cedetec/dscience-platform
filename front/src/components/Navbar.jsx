import { NavLink, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Style.css"; 

function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  // 1. DETECTAMOS SI HAY SESIÓN ACTIVA
  const isAuthenticated = !!localStorage.getItem("token");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const publicPaths = ["/", "/login", "/docs"];
  const isPublicPage = publicPaths.includes(location.pathname);

  const publicLinks = [
    { to: "/docs", label: "Documentación" },
  ];

  const internalLinks = [
    { to: "/dashboard", label: "Inferencia" },
    { to: "/admin", label: "Administración" },
  ];

  // 2. Si está logueado, mostramos los links internos incluso en el Home
  const linksToShow = isAuthenticated ? internalLinks : (isPublicPage ? publicLinks : internalLinks);

  return (
    <nav className={`navbar navbar-expand-lg smnn-navbar fixed-top ${scrolled ? "smnn-navbar--scrolled" : ""}`}>
      <div className="container-fluid px-4">
        
        <div className="left-group">
            {/* 3. Lógica dinámica para el botón izquierdo */}
            {!isAuthenticated && isPublicPage && (
              <Link to="/login" className="btn-login-nav">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Login</span>
              </Link>
            )}

            {/* Si está en el Home pero YA ESTÁ LOGUEADO, le mostramos un atajo */}
            {isAuthenticated && location.pathname === "/" && (
              <Link to="/dashboard" className="btn-login-nav" style={{ backgroundColor: '#10b981', color: 'white', border: 'none' }}>
                  <span>Ir al Panel</span>
              </Link>
            )}

            {/* 4. El logo ahora es inteligente */}
            <Link 
              className="brand-link" 
              to={isAuthenticated ? "/dashboard" : "/"} 
              style={{ marginLeft: (!isAuthenticated && isPublicPage) ? '0' : '1.5rem', transition: 'margin 0.3s ease' }}
            >
                <div className="brand-icon-box">d</div>
                <span className="brand-text">dscience</span>
            </Link>
        </div>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            {linksToShow.map(({ to, label }) => (
              <li className="nav-item" key={to}>
                <NavLink to={to} className={({ isActive }) => `nav-link nav-link-custom ${isActive ? "active" : ""}`}>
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