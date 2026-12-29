/**
 * @file Footer.jsx
 * @brief Pie de página global de la aplicación.
 * @description Muestra la información institucional, los créditos de los proyectos de título
 * y los integrantes de los equipos de desarrollo.
 */

import { User, GraduationCap } from "lucide-react";
import "./Style.css";

/**
 * @function Footer
 * @brief Componente visual del pie de página.
 * @details Estructurado en 3 columnas: Marca/Logo, Descripción de Proyectos y Equipo.
 * Utiliza iconos de la librería Lucide-React.
 * @returns {JSX.Element} Elemento footer semántico.
 */

function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-grid">
        
        {/* Columna 1: Marca y Descripción */}
        <div className="footer-brand">
          <div className="footer-logo-row">
            <img className="dscience-footer-mark" src={process.env.PUBLIC_URL + "/dscience-mark.svg"} alt="" />
            <span className="f-logo-text">D-Science</span>
          </div>
          <p className="footer-desc">
            Plataforma experimental para la gestión oportuna y 
            pertinente de la investigación aplicada en salud.
          </p>
          <div className="usach-placeholder">
            <img src="/Analista-ComCientifica-color1.png" alt="Logo USACH" className="usach-logo" />
          </div>
        </div>

        {/* Columna 2: Proyectos de Título */}
        <div>
          <h4 className="footer-heading">Proyectos de Título</h4>
          <div className="project-item">
            <p className="project-quote">
              "Diseño e implementación de plataforma de ciencia de datos para investigación colaborativa"
            </p>
          </div>
          <div className="project-item" style={{ marginTop: '15px' }}>
            <p className="project-quote">
              "Desarrollo de un prototipo de inteligencia artificial conversacional para el uso asistido de una plataforma de ciencia de datos en salud"
            </p>
          </div>
          <p className="degree-info" style={{ marginTop: '15px' }}>
            Tesis para optar al título de Analista en Computación Científica.
          </p>
        </div>

        {/* Columna 3: Equipo */}
        <div>
          <h4 className="footer-heading">Equipo</h4>
          <ul className="team-list">
            {/* Tesistas Proyecto 1 */}
            <li className="team-item">
              <User size={16} className="icon-student" /> 
              Cristóbal Gallardo Cubillos
            </li>
            <li className="team-item">
              <User size={16} className="icon-student" /> 
              Vicente Santos Varas
            </li>
            
            {/* Tesista Proyecto 2 */}
            <li className="team-item" style={{ marginTop: '10px' }}>
              <User size={16} className="icon-student" /> 
              Gabriel Valdez Nole
            </li>
            
            {/* Profesor Guía Común */}
            <li className="team-item" style={{ marginTop: '20px' }}>
              <GraduationCap size={18} className="icon-prof" /> 
              <span>Prof. Guía: Óscar Rojas Díaz</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="footer-separator"></div>

      <div className="footer-bottom">
        <span>Universidad de Santiago de Chile © 2025</span>
        <span>Departamento de Matemática y Ciencia de la Computación</span>
      </div>
    </footer>
  );
}

export default Footer;
