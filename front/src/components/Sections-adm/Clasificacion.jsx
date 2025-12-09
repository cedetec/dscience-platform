import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Activity, 
  MessageSquare, 
  FileText,
  AlertTriangle,
  CheckCircle2,
  Brain,
  Stethoscope,
  Clock,
  AlertCircle,
  RefreshCw,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

// --- Componentes UI ---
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
    success: { bg: '#dcfce7', text: '#15803d' },
    primary: { bg: '#e0e7ff', text: '#4338ca' },
    warning: { bg: '#ffedd5', text: '#c2410c' },
    danger: { bg: '#fee2e2', text: '#b91c1c' },
  };
  const style = styles[type] || styles.light;
  return (
    <span className="badge rounded-pill fw-medium px-2 py-1" style={{ backgroundColor: style.bg, color: style.text }}>
      {children}
    </span>
  );
};

// --- Datos Simulados ---
const NLP_MODELS = [
  { id: 'biobert_v3', name: 'BioBERT Triage v3.0', accuracy: '89%', type: 'Transformer' },
  { id: 'lstm_fast', name: 'FastText LSTM v1.2', accuracy: '84%', type: 'RNN' },
  { id: 'svm_classic', name: 'SVM Clinical v5', accuracy: '81%', type: 'Classical' },
];

const EXAMPLE_CASES = [
  { 
    title: "Dolor Torácico", 
    text: "Paciente masculino de 54 años presenta dolor opresivo en el pecho irradiado al brazo izquierdo, sudoración fría y dificultad para respirar desde hace 30 minutos. Antecedentes de hipertensión.",
    vitals: "PA: 140/90, FC: 110"
  },
  { 
    title: "Dolor Abdominal", 
    text: "Mujer de 25 años con dolor abdominal en fosa ilíaca derecha de 12 horas de evolución, asociado a náuseas y fiebre baja. Dolor aumenta al caminar.",
    vitals: "PA: 110/70, FC: 85, Temp: 37.8"
  },
  { 
    title: "Traumatismo Menor", 
    text: "Niño de 8 años con corte superficial en rodilla tras caída en bicicleta. Sangrado controlado, dolor leve, sin pérdida de conciencia.",
    vitals: "PA: 100/60, FC: 90"
  }
];

export default function App() {
  // Estado Inputs
  const [selectedModel, setSelectedModel] = useState(NLP_MODELS[0].id);
  const [inputText, setInputText] = useState(EXAMPLE_CASES[0].text);
  const [vitals, setVitals] = useState(EXAMPLE_CASES[0].vitals);
  
  // Estado Resultados
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleClassify = () => {
    setLoading(true);
    setResult(null);

    // Simulación de inferencia NLP
    setTimeout(() => {
      // Lógica simple simulada basada en palabras clave
      const text = inputText.toLowerCase();
      let esiLevel = 4;
      let label = "ESI 4 - Menos Urgente";
      let probabilities = [5, 10, 15, 60, 10]; // Default ESI 4

      if (text.includes("pecho") || text.includes("respirar") || text.includes("inconsciente")) {
        esiLevel = 2;
        label = "ESI 2 - EMERGENCIA";
        probabilities = [15, 75, 8, 2, 0];
      } else if (text.includes("abdominal") || text.includes("fiebre") || text.includes("dolor intenso")) {
        esiLevel = 3;
        label = "ESI 3 - Urgencia";
        probabilities = [2, 18, 70, 8, 2];
      } else if (text.includes("corte") || text.includes("leve")) {
         esiLevel = 5;
         label = "ESI 5 - No Urgente";
         probabilities = [0, 2, 8, 20, 70];
      }

      const chartData = [
        { name: 'ESI 1', prob: probabilities[0], fill: '#ef4444' },
        { name: 'ESI 2', prob: probabilities[1], fill: '#f97316' },
        { name: 'ESI 3', prob: probabilities[2], fill: '#eab308' },
        { name: 'ESI 4', prob: probabilities[3], fill: '#22c55e' },
        { name: 'ESI 5', prob: probabilities[4], fill: '#3b82f6' },
      ];

      setResult({
        level: esiLevel,
        label,
        probabilities: chartData,
        inferenceTime: '120ms',
        keywords: text.includes("pecho") ? ["dolor opresivo", "pecho", "sudoración", "brazo izquierdo"] : ["síntomas generales"]
      });
      setLoading(false);
    }, 1000);
  };

  const loadExample = (example) => {
    setInputText(example.text);
    setVitals(example.vitals);
    setResult(null);
  };

  return (
    <div className="bg-light min-vh-100 py-4 font-sans text-dark">
      <div className="container-fluid" style={{ maxWidth: '1600px' }}>
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h3 fw-bold text-dark d-flex align-items-center gap-2 m-0">
              <div className="bg-warning bg-opacity-10 p-2 rounded-3 text-warning">
                 <Brain size={28} color="#f97316" />
              </div>
              Simulador de Triage (Clasificación NLP)
            </h1>
            <p className="text-muted ms-1 mb-0">Prueba el modelo de lenguaje con casos clínicos reales o simulados.</p>
          </div>
          <div className="d-flex gap-2">
             <div className="d-flex align-items-center gap-2 px-3 py-2 bg-white rounded-pill border shadow-sm">
                <Zap size={16} className="text-warning" fill="currentColor" />
                <span className="small fw-bold text-muted">Modelo Activo</span>
             </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* COLUMNA IZQUIERDA: INPUTS */}
          <div className="col-lg-5 col-xl-4">
             <div className="d-flex flex-column gap-4">
                
                {/* Selección de Modelo */}
                <Card className="border-warning border-opacity-25 bg-warning bg-opacity-5">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{color: '#c2410c'}}>
                        <Settings size={18} /> Configuración
                    </h6>
                    <select 
                        className="form-select border-warning border-opacity-25 fw-medium text-dark mb-2"
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                    >
                        {NLP_MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                    <div className="d-flex justify-content-between align-items-center px-1">
                         <span className="text-muted small">Arquitectura: {NLP_MODELS.find(m => m.id === selectedModel)?.type}</span>
                         <Badge type="warning">{NLP_MODELS.find(m => m.id === selectedModel)?.accuracy}</Badge>
                    </div>
                </Card>

                {/* Área de Entrada */}
                <Card className="h-100">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FileText size={18} className="text-secondary" /> Datos del Paciente
                        </h6>
                        <div className="dropdown">
                            <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                Cargar Ejemplo
                            </button>
                            <ul className="dropdown-menu">
                                {EXAMPLE_CASES.map((ex, i) => (
                                    <li key={i}><a className="dropdown-item" href="#" onClick={() => loadExample(ex)}>{ex.title}</a></li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">Relato Clínico (Anamnesis)</label>
                        <textarea 
                            className="form-control bg-light" 
                            rows="6"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Escriba aquí los síntomas y relato del paciente..."
                        ></textarea>
                    </div>

                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted">Signos Vitales (Opcional)</label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0"><Stethoscope size={16} /></span>
                            <input 
                                type="text" 
                                className="form-control border-start-0 ps-0" 
                                value={vitals}
                                onChange={(e) => setVitals(e.target.value)}
                                placeholder="Ej: PA: 120/80, FC: 80, Sat: 98%"
                            />
                        </div>
                    </div>

                    <button 
                        onClick={handleClassify}
                        disabled={loading || !inputText}
                        className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white"
                        style={{ backgroundColor: '#ea580c' }}
                    >
                        {loading ? (
                            <RefreshCw className="spin-animation" size={18} />
                        ) : (
                            <Activity size={18} />
                        )}
                        {loading ? 'Analizando Texto...' : 'Clasificar Urgencia'}
                    </button>
                </Card>
             </div>
          </div>

          {/* COLUMNA DERECHA: RESULTADOS */}
          <div className="col-lg-7 col-xl-8">
            {!result ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 border-2 border-dashed rounded-4 bg-white opacity-75">
                    <div className="bg-light p-4 rounded-circle mb-4">
                        <MessageSquare size={64} className="text-muted opacity-25" />
                    </div>
                    <h4 className="fw-bold text-secondary">Esperando relato clínico</h4>
                    <p className="text-muted max-w-md mx-auto">Ingresa los datos del paciente y ejecuta el modelo para obtener la clasificación ESI.</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4 animate-fade-in">
                    
                    {/* Tarjeta de Resultado Principal */}
                    <div className="row">
                        <div className="col-12">
                             <Card className={`text-center py-5 border-start border-5 ${result.level <= 2 ? 'border-danger bg-danger bg-opacity-5' : result.level === 3 ? 'border-warning bg-warning bg-opacity-5' : 'border-success bg-success bg-opacity-5'}`}>
                                <div className={`d-inline-flex p-3 rounded-circle mb-3 ${result.level <= 2 ? 'bg-danger text-white' : result.level === 3 ? 'bg-warning text-dark' : 'bg-success text-white'}`}>
                                    {result.level <= 2 ? <AlertTriangle size={48} /> : <CheckCircle2 size={48} />}
                                </div>
                                <h1 className="display-4 fw-bold text-dark mb-1">{result.label}</h1>
                                <p className="text-muted fs-5">
                                    {result.level <= 2 ? 'Atención Inmediata Requerida' : result.level === 3 ? 'Evaluación Pronta' : 'Puede Esperar'}
                                </p>
                             </Card>
                        </div>
                    </div>

                    <div className="row g-4">
                        {/* Confianza del Modelo */}
                        <div className="col-md-7">
                            <Card className="h-100">
                                <h6 className="fw-bold mb-4 text-muted small text-uppercase">Confianza del Modelo por Clase</h6>
                                <div style={{ width: '100%', height: 250 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={result.probabilities} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                            <XAxis type="number" domain={[0, 100]} hide />
                                            <YAxis type="category" dataKey="name" width={50} tick={{fontSize: 12, fontWeight: 'bold'}} />
                                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                            <Bar dataKey="prob" radius={[0, 4, 4, 0]} barSize={20}>
                                                {result.probabilities.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </div>

                        {/* Explicabilidad (Atención) */}
                        <div className="col-md-5">
                            <Card className="h-100 bg-dark text-white" style={{background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)'}}>
                                <div className="d-flex justify-content-between align-items-start mb-4">
                                    <h6 className="fw-bold text-white opacity-75 small text-uppercase mb-0">Atención del Modelo</h6>
                                    <Badge type="light">{result.inferenceTime}</Badge>
                                </div>
                                
                                <p className="small opacity-75 mb-3">Palabras clave que activaron la clasificación:</p>
                                
                                <div className="d-flex flex-wrap gap-2">
                                    {result.keywords.map((k, i) => (
                                        <span key={i} className="badge bg-white text-dark border px-3 py-2 fw-normal">
                                            {k}
                                        </span>
                                    ))}
                                </div>

                                <div className="mt-auto pt-4">
                                    <div className="d-flex align-items-center gap-2 small text-warning opacity-75">
                                        <AlertCircle size={14} />
                                        <span>Verificar siempre signos vitales reales.</span>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>

                </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}