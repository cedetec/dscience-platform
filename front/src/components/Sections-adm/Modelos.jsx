import React from 'react';
import { 
  BarChart3, 
  AlertCircle, 
  Network, 
  ArrowRight 
} from 'lucide-react';

const Admin_modelos = () => {
  return (
    <>
      {/* --- Catalog Section --- */}
      <h3 className="fw-bold text-dark mb-4">Catálogo de Modelos</h3>
      
      <div className="row g-4">
        
        {/* Model Card 1 */}
        <div className="col-12 col-md-4">
          <ModelCard 
            title="Predicción de Demanda"
            description="Regresión lineal para estimar ocupación de camas UCI basado en datos históricos."
            icon={<BarChart3 className="text-primary" />}
            iconBg="#e6f2ff" // Azul muy claro
            status="ONLINE"
            badgeClass="bg-success text-white" 
          />
        </div>

        {/* Model Card 2 */}
        <div className="col-12 col-md-4">
          <ModelCard 
            title="Clasificación de Triage"
            description="Categorización automática de urgencia (C1-C5) mediante NLP de síntomas."
            icon={<AlertCircle className="text-danger" />} 
            iconBg="#fff3e0" // Naranja muy claro
            status="ONLINE"
            badgeClass="bg-success text-white"
          />
        </div>

        {/* Model Card 3 */}
        <div className="col-12 col-md-4">
          <ModelCard 
            title="Clusterización Clínica"
            description="Algoritmo K-Means para segmentar pacientes con patologías similares."
            icon={<Network style={{ color: '#8833ff' }} />}
            iconBg="#f3e6ff" // Morado muy claro
            status="ENTRENANDO"
            badgeClass="bg-warning text-dark"
          />
        </div>

      </div>
    </>
  );
};

const ModelCard = ({ title, description, icon, iconBg, status, badgeClass }) => {
  return (
    <div className="card h-100 border-0 shadow-sm transition-hover">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div 
            className="d-flex align-items-center justify-content-center rounded" 
            style={{ width: '45px', height: '45px', backgroundColor: iconBg }}
          >
            {icon}
          </div>
          <span className={`badge rounded-pill ${badgeClass} px-3 py-2`} style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
            {status}
          </span>
        </div>
        
        <h4 className="card-title fw-bold fs-5 mb-2">{title}</h4>
        <p className="card-text text-muted mb-4 small">
          {description}
        </p>
        
        <a href="#" className="text-decoration-none fw-bold d-flex align-items-center" style={{ color: '#112240' }}>
          Abrir Panel <ArrowRight size={16} className="ms-2" />
        </a>
      </div>
    </div>
  );
};

export default Admin_modelos;