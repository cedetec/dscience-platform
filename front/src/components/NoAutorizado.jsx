import React from 'react';

function Admin_reportes() {
  // Colores extraídos aproximados de tu imagen para asegurar consistencia
  const themeColors = {
    purplePrimary: '#304d9a', // El morado de las barras/botón activo
    purpleLight: '#eef2ff',   // Un fondo muy suave para el icono
    textDark: 'var(--ink)',      // El color oscuro del sidebar/títulos
  };

  return (
    // Contenedor fluido para que ocupe el espacio disponible del dashboard
    <div className="container-fluid p-4 h-100 d-flex align-items-center justify-content-center">
      
      {/* Tarjeta estilo dashboard: Borde redondeado, sombra suave, fondo blanco */}
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center" style={{ maxWidth: '600px', width: '100%' }}>
        
        <div className="card-body">
          {/* Icono de Candado con estilo "dscience" (Círculo morado claro, icono oscuro) */}
          <div 
            className="d-inline-flex align-items-center justify-content-center mb-4 rounded-circle"
            style={{ 
              width: '80px', 
              height: '80px', 
              backgroundColor: themeColors.purpleLight,
              color: themeColors.purplePrimary 
            }}
          >
            {/* Icono SVG (Bootstrap Icons) */}
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" className="bi bi-shield-lock-fill" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.777 11.777 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7.159 7.159 0 0 0 1.048-.625 11.775 11.775 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.541 1.541 0 0 0-1.044-1.263 6.267 6.267 0 0 0-2.887-.87C9.843.266 8.69 0 8 0zm0 5a1.5 1.5 0 0 1 .5 2.915l.385 1.99a.5.5 0 0 1-.491.595h-.788a.5.5 0 0 1-.49-.595l.384-1.99A1.5 1.5 0 0 1 8 5z"/>
            </svg>
          </div>

          {/* Títulos alineados con la estética "Dashboard Personal" */}
          <h2 className="fw-bold mb-3" style={{ color: themeColors.textDark }}>
            Acceso Restringido
          </h2>
          
          <p className="text-muted mb-5 fs-5">
            Esta sección del Laboratorio Virtual requiere permisos de administrador o analista avanzado.
          </p>

          {/* Botones de acción */}
          <div className="d-flex justify-content-center gap-3">
            {/* Botón principal: Usa el morado del sistema */}
            <button 
              className="btn px-4 py-2 fw-semibold rounded-3 text-white"
              style={{ backgroundColor: themeColors.purplePrimary }}
              onClick={() => window.location.href = '/dashboard'} // Ajusta tu ruta
            >
              Volver al Dashboard
            </button>

            {/* Botón secundario: Estilo "outline" o gris suave */}
            <button 
              className="btn btn-light px-4 py-2 fw-semibold rounded-3 text-secondary"
              onClick={() => window.history.back()}
            >
              Regresar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Admin_reportes;