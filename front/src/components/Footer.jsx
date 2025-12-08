/**
 * @file Footer.jsx
 * @brief Pie de página global de la aplicación.
 * @description Muestra la información institucional, los créditos del proyecto de título
 * y los integrantes del equipo de desarrollo.
 */

import { User, GraduationCap } from "lucide-react";
import "./Style.css";

/**
 * @function Footer
 * @brief Componente visual del pie de página.
 * @details Estructurado en 3 columnas: Marca/Logo, Descripción del Proyecto y Equipo.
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
            <div className="f-logo-box">ds</div>
            <span className="f-logo-text">dscience</span>
          </div>
          <p className="footer-desc">
            Plataforma experimental para la gestión oportuna y 
            pertinente de la investigación aplicada en salud.
          </p>
          <div className="usach-placeholder">
            <img src="/Analista-ComCientifica-color1.png" alt="Logo USACH" className="usach-logo" />
          </div>
        </div>

        {/* Columna 2: Proyecto */}
        <div>
          <h4 className="footer-heading">Proyecto de Título</h4>
          <p className="project-quote">
            "Diseño e implementación de plataforma de ciencia de datos para investigación colaborativa"
          </p>
          <p className="degree-info">
            Tesis para optar al título de Analista en Computación Científica.
          </p>
        </div>

        {/* Columna 3: Equipo */}
        <div>
          <h4 className="footer-heading">Equipo</h4>
          <ul className="team-list">
            <li className="team-item">
              <User size={16} className="icon-student" /> 
              Cristobal Gallardo Cubillos
            </li>
            <li className="team-item">
              <User size={16} className="icon-student" /> 
              Vicente Santos Varas
            </li>
            
            {/* Espacio extra para separar al profesor */}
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