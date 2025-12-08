/**
 * @file Main.jsx
 * @brief Landing Page pública de la plataforma D-Science.
 * @description Esta es la primera vista que tienen los usuarios (no autenticados).
 * Presenta la propuesta de valor, la arquitectura del sistema y las capacidades de IA.
 * @author Tu Nombre / Equipo D-Science
 */

import { ArrowRight, PlayCircle, FileText, Monitor, Server, Database, TrendingUp, Filter, Users, Activity } from "lucide-react";
import "./Style.css";
import Footer from "./Footer";

/**
 * @function Inicio
 * @brief Componente principal de la página de inicio.
 * @details Estructura visual dividida en 3 secciones:
 * 1. Hero Section: Título y botones de acción (Simulación/Docs).
 * 2. Arquitectura: Diagrama interactivo de microservicios (Frontend, Backend, BD).
 * 3. Capacidades: Tarjetas explicativas de los modelos de IA (Predicción, Clustering, etc).
 * * @returns {JSX.Element} Renderiza la vista completa del Landing Page.
 */

function Inicio() {
  return (
    <div className="inicio-container">
      
      {/* 1. HERO SECTION (Igual a imagen 2) */}
      <section className="hero-wrapper">
        <div className="hero-content">
          <span className="hero-badge">⚡ Labor Leittitia Nostra</span>
          
          <h1 className="hero-title">
            Ciencia de Datos Modular <br />
            para la <span className="highlight">Investigación Colaborativa</span>
          </h1>
          
          <p className="hero-desc">
            Una plataforma diseñada bajo principios <strong>FAIR</strong> y arquitectura de microservicios 
            para cerrar la brecha entre la investigación académica y la aplicación clínica en salud.
          </p>
          
          <div className="hero-buttons">
            <a href="/simulacion" className="btn-orange">
              Ver Simulación <PlayCircle size={18} />
            </a>
            <a href="/docs" className="btn-outline">
              <FileText size={18} /> Leer Documentación
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="glass-card">
            {/* Visual abstracto o placeholder */}
          </div>
          <div className="status-badge">
            <span className="status-label">Estado del Sistema</span>
            <span className="status-value">
              <div className="dot-green"></div> Operativo (Docker)
            </span>
          </div>
        </div>
      </section>

      {/* 2. ARQUITECTURA SECTION (Igual a imagen 3) */}
      <section className="section-container">
        <h2 className="section-title">Arquitectura Modular & Escalable</h2>
        <p className="section-subtitle">
          Basada en contenedores Docker independientes para garantizar la reproducibilidad y el despliegue flexible en entornos locales o nube.
        </p>

        <div className="arch-grid">
          {/* Card Frontend */}
          <div className="arch-card frontend">
            <h3><Monitor size={20} className="text-primary"/> Frontend (UI/UX)</h3>
            <p>React + Bootstrap. Dos vistas principales: Clínico e Investigador.</p>
            <span className="tech-tag">Puerto: 8081</span>
          </div>

          {/* Card Backend (Negra) */}
          <div className="arch-card dark">
            <h3>
              <Server size={20} /> Backend Gateway 
              <span className="badge-node">Node.js</span>
            </h3>
            <p>Orquestación de peticiones, autenticación y gestión de ciclo de vida.</p>
            
            <div className="btn-group-mini flex-wrap">
              <div className="btn-mini">Auth Service</div>
              <div className="btn-mini">Ingesta Datos</div>
              <div className="btn-mini">Predicción</div>
              <div className="btn-mini">Agrupamiento</div>
              <div className="btn-mini">Optimización</div>
              <div className="btn-mini">Inferencia</div>
            </div>
          </div>

          {/* Card Persistencia */}
          <div className="arch-card persistence">
            <h3><Database size={20} className="text-success"/> Persistencia Híbrida</h3>
            <div className="mb-3">
              <strong className="d-block mb-1 text-dark" style={{fontSize: '0.9rem'}}>PostgreSQL:</strong>
              <p className="m-0 mb-2">Datos relacionales y usuarios.</p>
            </div>
            <div>
              <strong className="d-block mb-1 text-dark" style={{fontSize: '0.9rem'}}>MongoDB:</strong>
              <p className="m-0">Datasets clínicos no estructurados (JSON).</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CAPACIDADES DE INFERENCIA (Igual a imagen 1) */}
      <section className="section-container" style={{backgroundColor: '#f8fafc'}}>
        <div style={{marginBottom: '2rem'}}>
          <small className="text-uppercase fw-bold text-muted">Funcionalidades Principales</small>
          <h2 className="section-title mt-2 mb-0">Capacidades de Inferencia y Análisis</h2>
        </div>

        <div className="caps-grid">
          {/* Predicción */}
          <div className="cap-card">
            <div className="icon-sq bg-blue-light"><TrendingUp size={24} /></div>
            <h4>Predicción</h4>
            <p>Modelos de regresión para estimar demanda hospitalaria y probabilidad de progresión.</p>
          </div>

          {/* Clasificación */}
          <div className="cap-card">
            <div className="icon-sq bg-orange-light"><Filter size={24} /></div>
            <h4>Clasificación</h4>
            <p>Algoritmos para categorización automática de pacientes por nivel de urgencia.</p>
          </div>

          {/* Agrupamiento */}
          <div className="cap-card">
            <div className="icon-sq bg-purple-light"><Users size={24} /></div>
            <h4>Agrupamiento</h4>
            <p>Segmentación de pacientes (Clustering) para identificar patrones ocultos clínicos.</p>
          </div>

          {/* Optimización */}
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