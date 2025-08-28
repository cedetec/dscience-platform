// src/components/Main.jsx
import "./Style.css";

function Inicio() {
  return (
    <div className="inicio-container">

      {/* Hero Section */}
      <header className="hero-section text-center text-white">
        <div className="container">
          <h1 className="fw-bold">Bienvenido a ⚕️ SMNN</h1>
          <p className="lead">
            Un sistema médico inteligente, kawaii y profesional ✨ para mejorar la atención en salud.
          </p>
          <a href="/login" className="btn btn-light btn-lg shadow-sm mt-3">
            Ingresar al sistema
          </a>
        </div>
      </header>

      {/* Features */}
      <section className="features py-5">
        <div className="container text-center">
          <h2 className="mb-4 text-primary">Características principales 💖</h2>
          <div className="row">
            <div className="col-md-4">
              <div className="card feature-card shadow-sm">
                <div className="card-body">
                  <span className="emoji">🩺</span>
                  <h5 className="card-title">Gestión Médica</h5>
                  <p className="card-text">
                    Administra pacientes, historiales y predicciones de forma kawaii pero eficiente.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card feature-card shadow-sm">
                <div className="card-body">
                  <span className="emoji">📊</span>
                  <h5 className="card-title">Dashboard Intuitivo</h5>
                  <p className="card-text">
                    Visualiza métricas médicas con gráficas modernas y amigables ✨.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card feature-card shadow-sm">
                <div className="card-body">
                  <span className="emoji">💌</span>
                  <h5 className="card-title">Soporte Cercano</h5>
                  <p className="card-text">
                    Nuestro equipo médico kawai siempre listo para ayudarte 💖.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer text-center py-3">
        <p>⚕️ SSMN - Servicio de Salud Metropolitano Norte © 2025</p>
      </footer>
    </div>
  );
}

export default Inicio;
