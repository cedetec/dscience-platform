import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Table as TableIcon, 
  Filter, 
  Trash2, 
  CheckSquare, 
  Square, 
  ArrowRight, 
  RotateCcw, 
  Wand2, // Icono mágico para limpieza
  Save, 
  BarChart, 
  MoreHorizontal,
  Eraser,
  Sliders,
  AlertTriangle,
  Download
} from 'lucide-react';

// --- Componentes UI Reutilizables ---

const Card = ({ children, className = "" }) => (
  <div className={`card border-0 shadow-sm ${className}`} style={{ borderRadius: '12px' }}>
    <div className="card-body p-4">
      {children}
    </div>
  </div>
);

const Badge = ({ children, type = "light" }) => {
  const styles = {
    light: { bg: '#f8f9fa', text: '#6c757d' },
    primary: { bg: '#e0e7ff', text: '#4338ca' },
    success: { bg: '#dcfce7', text: '#15803d' },
    warning: { bg: '#ffedd5', text: '#c2410c' },
    danger: { bg: '#fee2e2', text: '#b91c1c' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1 small" style={{ backgroundColor: style.bg, color: style.text, fontSize: '0.75rem' }}>
      {children}
    </span>
  );
};

// --- Datos Simulados (Sucios) ---

const RAW_TABLES = [
  { id: 'raw_patients_2024', name: 'raw_pacientes_ingresos_2024', rows: 12500, quality: 'Baja' },
  { id: 'crm_leads', name: 'crm_ventas_leads_q3', rows: 4500, quality: 'Media' },
  { id: 'iot_sensors', name: 'sensor_logs_industrial', rows: 89000, quality: 'Alta' },
];

const INITIAL_DATA = [
  { id: 101, edad: 45, presion: '120/80', colesterol: 210, diabetes: 'No', ingreso: 45000, region: 'Norte' },
  { id: 102, edad: null, presion: '130/85', colesterol: 245, diabetes: 'Si', ingreso: 32000, region: 'Norte' }, // Dirty: Edad null
  { id: 103, edad: 62, presion: null, colesterol: null, diabetes: 'No', ingreso: 52000, region: 'Sur' }, // Dirty: Multiples nulls
  { id: 104, edad: 35, presion: '115/75', colesterol: 180, diabetes: 'No', ingreso: null, region: 'Este' }, // Dirty: Ingreso null
  { id: 105, edad: 45, presion: '120/80', colesterol: 210, diabetes: 'No', ingreso: 45000, region: 'Norte' }, // Dirty: Duplicado de 101
  { id: 106, edad: 28, presion: '110/70', colesterol: 160, diabetes: null, ingreso: 28000, region: 'Oeste' }, 
  { id: 107, edad: 55, presion: '140/90', colesterol: 290, diabetes: 'Si', ingreso: 65000, region: 'Sur' },
  { id: 108, edad: 72, presion: '150/95', colesterol: 310, diabetes: 'Si', ingreso: 12000, region: null },
];

export default function App() {
  const [selectedTable, setSelectedTable] = useState(RAW_TABLES[0].id);
  const [data, setData] = useState(INITIAL_DATA);
  const [columns, setColumns] = useState(Object.keys(INITIAL_DATA[0]).map(key => ({ name: key, selected: true, type: typeof INITIAL_DATA[0][key] === 'number' ? 'Numérico' : 'Texto' })));
  const [pipeline, setPipeline] = useState([]);
  const [stats, setStats] = useState({ rows: 0, nulls: 0, dups: 0 });

  // Calcular estadísticas al cambiar datos
  useEffect(() => {
    let nullCount = 0;
    const ids = data.map(r => r.id);
    const dups = ids.length - new Set(ids).size;
    
    data.forEach(row => {
      Object.values(row).forEach(val => {
        if (val === null || val === undefined || val === '') nullCount++;
      });
    });

    setStats({ rows: data.length, nulls: nullCount, dups });
  }, [data]);

  // --- Acciones de Limpieza ---

  const handleToggleColumn = (colName) => {
    setColumns(prev => prev.map(col => 
      col.name === colName ? { ...col, selected: !col.selected } : col
    ));
    addToPipeline(`Toggle columna: ${colName}`);
  };

  const removeDuplicates = () => {
    const unique = [];
    const map = new Map();
    for (const item of data) {
        if(!map.has(item.id)){
            map.set(item.id, true);    // set any value to Map
            unique.push(item);
        }
    }
    setData(unique);
    addToPipeline('Eliminar duplicados (por ID)');
  };

  const fillNulls = () => {
    const newData = data.map(row => {
      const newRow = { ...row };
      // Lógica simple de imputación: Media para números, 'Desconocido' para texto
      if (newRow.edad === null) newRow.edad = 45; // Media simulada
      if (newRow.ingreso === null) newRow.ingreso = 41000;
      if (newRow.colesterol === null) newRow.colesterol = 200;
      if (newRow.presion === null) newRow.presion = '120/80'; // Moda
      if (newRow.diabetes === null) newRow.diabetes = 'No';
      if (newRow.region === null) newRow.region = 'Desconocido';
      return newRow;
    });
    setData(newData);
    addToPipeline('Imputar valores nulos (Media/Moda)');
  };

  const dropNullRows = () => {
    const newData = data.filter(row => Object.values(row).every(val => val !== null));
    setData(newData);
    addToPipeline('Eliminar filas con nulos');
  };

  const resetData = () => {
    setData(INITIAL_DATA);
    setPipeline([]);
    setColumns(prev => prev.map(c => ({ ...c, selected: true })));
  };

  const addToPipeline = (action) => {
    setPipeline(prev => [...prev, { id: Date.now(), action, time: new Date().toLocaleTimeString() }]);
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-3 mb-1">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                <Sliders size={28} />
              </div>
              Preprocesamiento & Limpieza
            </h1>
            <p className="text-muted ms-1 mb-0">Prepara tus datasets brutos para el entrenamiento de modelos de IA.</p>
          </div>
          <div className="d-flex gap-3">
             <div className="bg-white px-3 py-2 rounded-pill border d-flex align-items-center gap-2 shadow-sm">
                <Database size={14} className="text-secondary" />
             </div>
             <button className="btn btn-primary d-flex align-items-center gap-2">
                <Download size={18} /> Pre-Procesar Dataset
             </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: CONTROLES Y PIPELINE */}
          <div className="col-lg-3">
            <div className="d-flex flex-column gap-4">
              
              {/* Fuente de Datos */}
              <Card>
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <Database size={18} className="text-primary" />
                  Fuente de Datos
                </h6>
                <div className="mb-3">
                    <label className="form-label small text-muted text-uppercase fw-bold">Seleccionar Tabla</label>
                    <select 
                        className="form-select"
                        value={selectedTable}
                        onChange={(e) => setSelectedTable(e.target.value)}
                    >
                        {RAW_TABLES.map(t => (
                            <option key={t.id} value={t.id}>{t.name} ({t.rows} filas)</option>
                        ))}
                    </select>
                </div>
                <div className="d-flex justify-content-between align-items-center px-3 py-2 bg-light rounded border">
                    <span className="small text-muted">Calidad detectada:</span>
                    <Badge type={RAW_TABLES.find(t => t.id === selectedTable)?.quality === 'Baja' ? 'danger' : 'success'}>
                        {RAW_TABLES.find(t => t.id === selectedTable)?.quality}
                    </Badge>
                </div>
              </Card>

              {/* Selección de Features (Columnas) */}
              <Card>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                        <Filter size={18} className="text-primary" />
                        Feature Selection
                    </h6>
                    <span className="small text-muted">{columns.filter(c => c.selected).length}/{columns.length}</span>
                </div>
                
                <div className="d-flex flex-column gap-2 overflow-auto custom-scroll" style={{maxHeight: '200px'}}>
                    {columns.map(col => (
                        <div 
                            key={col.name} 
                            className={`d-flex align-items-center justify-content-between p-2 rounded cursor-pointer transition-all ${col.selected ? 'bg-primary bg-opacity-5' : 'bg-light opacity-50'}`}
                            onClick={() => handleToggleColumn(col.name)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="d-flex align-items-center gap-2">
                                {col.selected ? <CheckSquare size={16} className="text-primary" /> : <Square size={16} className="text-muted" />}
                                <span className="small fw-medium">{col.name}</span>
                            </div>
                            <span className="text-xs text-muted" style={{fontSize: '0.65rem'}}>{col.type}</span>
                        </div>
                    ))}
                </div>
              </Card>

              {/* Pipeline Historial */}
              <Card className="flex-grow-1">
                 <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">Pipeline de Transformación</h6>
                    <button onClick={resetData} className="btn btn-link p-0 text-muted hover-primary" title="Resetear">
                        <RotateCcw size={14} />
                    </button>
                 </div>
                 
                 {pipeline.length === 0 ? (
                     <div className="text-center py-4 text-muted small">
                         <Wand2 className="mb-2 opacity-25 mx-auto" />
                         No se han aplicado transformaciones
                     </div>
                 ) : (
                     <div className="d-flex flex-column gap-2 position-relative">
                         <div className="position-absolute top-0 bottom-0 start-0 ms-2 border-start border-2 border-light" style={{zIndex: 0}}></div>
                         {pipeline.map((step, idx) => (
                             <div key={step.id} className="d-flex gap-3 position-relative bg-white z-1 animate-slide-in">
                                 <div className="mt-1">
                                     <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{width: 20, height: 20, fontSize: 10}}>
                                         {idx + 1}
                                     </div>
                                 </div>
                                 <div className="pb-2">
                                     <p className="mb-0 small fw-medium text-dark">{step.action}</p>
                                     <span className="text-muted text-xs" style={{fontSize: '0.65rem'}}>{step.time}</span>
                                 </div>
                             </div>
                         ))}
                     </div>
                 )}
              </Card>

            </div>
          </div>

          {/* COLUMNA DERECHA: DATOS Y HERRAMIENTAS */}
          <div className="col-lg-9">
            <div className="d-flex flex-column gap-4">
                
                {/* Herramientas Rápidas y Stats */}
                <div className="row g-4">
                    <div className="col-md-8">
                        <Card className="h-100 py-3">
                            <h6 className="fw-bold mb-3 small text-uppercase text-muted">Acciones Rápidas</h6>
                            <div className="d-flex gap-2 flex-wrap">
                                <button onClick={fillNulls} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 bg-white">
                                    <Wand2 size={14} /> Imputar Nulos
                                </button>
                                <button onClick={dropNullRows} className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2 bg-white">
                                    <Eraser size={14} /> Eliminar Filas Vacías
                                </button>
                                <button onClick={removeDuplicates} className="btn btn-outline-warning text-dark btn-sm d-flex align-items-center gap-2 bg-white">
                                    <Trash2 size={14} /> Quitar Duplicados
                                </button>
                                <div className="vr mx-2 text-muted"></div>
                                <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 bg-white">
                                    <BarChart size={14} /> Normalizar (0-1)
                                </button>
                            </div>
                        </Card>
                    </div>
                    <div className="col-md-4">
                         <Card className="h-100 bg-white border-primary border-opacity-25" style={{borderLeftWidth: '4px'}}>
                            <div className="d-flex justify-content-around text-center h-100 align-items-center">
                                <div>
                                    <div className="h3 fw-bold text-dark mb-0">{stats.rows}</div>
                                    <div className="text-muted small text-uppercase">Filas</div>
                                </div>
                                <div className="vr opacity-25"></div>
                                <div>
                                    <div className={`h3 fw-bold mb-0 ${stats.nulls > 0 ? 'text-danger' : 'text-success'}`}>{stats.nulls}</div>
                                    <div className="text-muted small text-uppercase">Celdas Vacías</div>
                                </div>
                                <div className="vr opacity-25"></div>
                                <div>
                                    <div className={`h3 fw-bold mb-0 ${stats.dups > 0 ? 'text-warning' : 'text-success'}`}>{stats.dups}</div>
                                    <div className="text-muted small text-uppercase">Duplicados</div>
                                </div>
                            </div>
                         </Card>
                    </div>
                </div>

                {/* Tabla Interactiva */}
                <Card className="flex-grow-1 p-0 overflow-hidden">
                    <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light bg-opacity-50">
                        <div className="d-flex align-items-center gap-2">
                            <TableIcon size={16} className="text-muted" />
                            <span className="fw-bold small text-uppercase text-dark">Vista Previa de Datos</span>
                        </div>
                        {stats.nulls > 0 && (
                            <div className="d-flex align-items-center gap-2 text-danger small bg-danger bg-opacity-10 px-2 py-1 rounded">
                                <AlertTriangle size={14} />
                                Se detectaron valores nulos
                            </div>
                        )}
                    </div>
                    
                    <div className="table-responsive" style={{maxHeight: '500px'}}>
                        <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.9rem' }}>
                            <thead className="bg-light sticky-top" style={{zIndex: 5}}>
                                <tr>
                                    {columns.map(col => (
                                        col.selected && (
                                            <th key={col.name} className="py-3 px-3 border-bottom text-muted small text-uppercase fw-bold" style={{minWidth: '100px'}}>
                                                <div className="d-flex justify-content-between align-items-center">
                                                    {col.name}
                                                    <MoreHorizontal size={14} className="text-muted opacity-50 cursor-pointer hover-dark" />
                                                </div>
                                            </th>
                                        )
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, idx) => (
                                    <tr key={idx}>
                                        {columns.map(col => {
                                            if (!col.selected) return null;
                                            const val = row[col.name];
                                            const isNull = val === null || val === '';
                                            return (
                                                <td key={col.name} className={`px-3 border-bottom-0 ${isNull ? 'bg-danger bg-opacity-10' : ''}`}>
                                                    {isNull ? (
                                                        <span className="text-danger small fst-italic">null</span>
                                                    ) : (
                                                        <span className="text-dark">{val}</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-2 border-top bg-light small text-muted text-center">
                        Mostrando muestra representativa de {data.length} registros
                    </div>
                </Card>

            </div>
          </div>

        </div>
      </div>
      <style>{`
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .hover-primary:hover { color: #4338ca !important; }
        .hover-dark:hover { color: #000 !important; opacity: 1 !important; }
        .animate-slide-in { animation: slideIn 0.3s ease-out; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}