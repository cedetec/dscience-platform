/**
 * @file Main.jsx
 * @brief Landing Page pública de la plataforma D-Science.
 */

import { TrendingUp, Filter, Users, Activity } from "lucide-react";
import { Link, Navigate } from "react-router-dom"; // <-- Usamos Navigate componente
import "./Style.css";
import Footer from "./Footer";

function Inicio() {
  const isAuthenticated = !!localStorage.getItem("token");

  // 1. REDIRECCIÓN ABSOLUTA: Si está logueado, lo botamos de aquí de inmediato
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // 2. Si NO está logueado, renderizamos la página normal
  return (
    <div className="inicio-container">
      {/* HERO SECTION */}
      <section className="hero-wrapper">
        <div className="hero-content">
          <h1 className="hero-title">
            Ciencia de Datos Modular <br />
            para la <span className="highlight">Investigación Colaborativa</span>
          </h1>
          <p className="hero-desc">
            Una plataforma diseñada bajo principios <strong>FAIR</strong> y arquitectura de microservicios 
            para cerrar la brecha entre la investigación académica y la aplicación clínica en salud.
          </p>

          <div style={{ marginTop: '2rem' }}>
              <Link 
                to="/login" 
                className="btn-login" 
                style={{ textDecoration: 'none', display: 'inline-block', padding: '12px 24px', fontSize: '1.1rem' }}
              >
                Iniciar Sesión
              </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="status-badge">
            <span className="status-label">Estado del Sistema</span>
            <span className="status-value">
              <div className="dot-green"></div> Operativo (Docker)
            </span>
          </div>
        </div>
      </section>

      {/* CAPACIDADES DE INFERENCIA */}
      <section className="section-container" style={{backgroundColor: '#f8fafc'}}>
        <div style={{marginBottom: '2rem'}}>
          <small className="text-uppercase fw-bold text-muted">Funcionalidades Principales</small>
          <h2 className="section-title mt-2 mb-0">Capacidades de Inferencia y Análisis</h2>
        </div>

        <div className="caps-grid">
          <div className="cap-card">
            <div className="icon-sq bg-blue-light"><TrendingUp size={24} /></div>
            <h4>Predicción</h4>
            <p>Modelos de regresión para estimar demanda hospitalaria y probabilidad de progresión.</p>
          </div>
          <div className="cap-card">
            <div className="icon-sq bg-orange-light"><Filter size={24} /></div>
            <h4>Clasificación</h4>
            <p>Algoritmos para categorización automática de pacientes por nivel de urgencia.</p>
          </div>
          <div className="cap-card">
            <div className="icon-sq bg-purple-light"><Users size={24} /></div>
            <h4>Agrupamiento</h4>
            <p>Segmentación de pacientes (Clustering) para identificar patrones ocultos clínicos.</p>
          </div>
          <div className="cap-card">
            <div className="icon-sq bg-teal-light"><Activity size={24} /></div>
            <h4>Optimización</h4>
            <p>Algoritmos para la gestión eficiente de camas hospitalarias e inventario crítico.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Inicio;