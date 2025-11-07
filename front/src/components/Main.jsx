import { ArrowRight } from "lucide-react";
import "./Style.css";
import Navbar from "./Navbar";

function Inicio() {
  return (
    <div className="inicio-container">
      {/* Navbar simple */}
      <Navbar />

      {/* Hero Section */}
      <header className="hero-section-pro">
        <div className="hero-text">
          <h1>Sistema Médico Nacional del Norte</h1>
          <p>
            Plataforma inteligente para la gestión y análisis clínico.  
            Diseñada para profesionales de la salud e investigadores.
          </p>
          <a href="/login" className="btn-primary">
            Acceder al sistema <ArrowRight className="icon" />
          </a>
        </div>
        <div className="hero-image">
          <img
            src="https://cdn-icons-png.flaticon.com/512/4149/4149670.png"
            alt="Medical data visualization"
          />
        </div>
      </header>

      {/* Features */}
      <section className="features-pro">
        <div className="feature">
          <div className="icon-box">🩺</div>
          <h3>Gestión de Pacientes</h3>
          <p>Registra, visualiza y actualiza historiales clínicos en tiempo real.</p>
        </div>
        <div className="feature">
          <div className="icon-box">📊</div>
          <h3>Análisis Predictivo</h3>
          <p>Modelos basados en IA para diagnóstico y pronóstico automatizado.</p>
        </div>
        <div className="feature">
          <div className="icon-box">🧠</div>
          <h3>Investigación y Datos</h3>
          <p>Infraestructura escalable para investigación médica colaborativa.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-pro">
        <p>© 2025 Servicio de Salud Metropolitano Norte — Plataforma SMNN</p>
      </footer>
    </div>
  );
}

export default Inicio;
