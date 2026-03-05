import React, { useState, useEffect } from 'react';
import { Play, Box, Calendar, LayoutGrid } from 'lucide-react';
import { getModelos } from '../../services/ModelosService';

// Sub-vistas de Inferencia
import InferencePrediction from './Inference/InferencePrediction';
import InferenceClassification from './Inference/InferenceClassification';
import InferenceClustering from './Inference/InferenceClustering';

const Card = ({ children }) => <div className="card border-0 shadow-sm p-4 h-100 bg-white rounded-3">{children}</div>;

// ACEPTAMOS LA PROP initialFilter
export default function MyModels({ initialFilter = 'all' }) {
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState(null);
    const [filter, setFilter] = useState(initialFilter);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setFilter(initialFilter);
        setSelectedModel(null); 
    }, [initialFilter]);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError(null);

            try {
                const [p, c, cl] = await Promise.all([
                    getModelos("prediction"),
                    getModelos("classification"),
                    getModelos("clustering"),
                ]);

                const all = [...p, ...c, ...cl].sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                );

                setModels(all);
            } catch (e) {
                console.error(e);
                setError("No se pudieron cargar los modelos");
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
    }, []);

    if (selectedModel) {
        const props = { model: selectedModel, onBack: () => setSelectedModel(null) };
        switch(selectedModel.algoritmo) {
            case 'prediction': return <InferencePrediction {...props} />;
            case 'classification': return <InferenceClassification {...props} />;
            case 'clustering': return <InferenceClustering {...props} />;
            default: return <div className="p-5 text-center">Tipo de modelo no soportado</div>;
        }
    }

    const filteredModels = filter === 'all' ? models : models.filter(m => m.algoritmo === filter);

    // Título dinámico según el filtro
    const getTitle = () => {
        switch(filter) {
            case 'prediction': return 'Laboratorio: Predicción';
            case 'classification': return 'Laboratorio: Clasificación';
            case 'clustering': return 'Laboratorio: Clustering';
            default: return 'Todos los Modelos';
        }
    };

    return (
        <div className="container-fluid py-4" style={{maxWidth: '1400px'}}>
            <div className="d-flex justify-content-between align-items-center mb-5">
                <div>
                    <h2 className="h3 fw-bold text-dark mb-1">{getTitle()}</h2>
                    <p className="text-muted mb-0">Selecciona un modelo para comenzar la inferencia.</p>
                </div>
                
                {/**/}
                {initialFilter === 'all' && (
                    <div className="d-flex gap-2">
                        <select className="form-select w-auto border-0 shadow-sm" value={filter} onChange={e => setFilter(e.target.value)}>
                            <option value="all">Todos los Tipos</option>
                            <option value="prediction">Predicción</option>
                            <option value="classification">Clasificación</option>
                            <option value="clustering">Clustering</option>
                        </select>
                    </div>
                )}
            </div>
            {loading && <div className="p-5 text-center">Cargando modelos...</div>}

            {!loading && error && (
            <div className="p-5 text-center">
                <p className="text-danger mb-3">{error}</p>
                <button className="btn btn-outline-dark" onClick={() => window.location.reload()}>
                Reintentar
                </button>
            </div>
            )}

            {!loading && !error && (
                filteredModels.length === 0 ? (
                    <div className="text-center py-5">
                        <LayoutGrid size={48} className="text-gray-300 mb-3"/>
                        <p className="text-muted">No hay modelos de este tipo disponibles.</p>
                    </div>
                ) : (
                    <div className="row g-4">
                        {filteredModels.map(m => (
                            <div key={m.id} className="col-md-6 col-lg-4 col-xl-3">
                                <Card>
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className={`p-2 rounded-3 ${
                                            m.algoritmo === 'prediction' ? 'bg-primary bg-opacity-10 text-primary' :
                                            m.algoritmo === 'classification' ? 'bg-warning bg-opacity-10 text-dark' :
                                            'bg-success bg-opacity-10 text-success'
                                        }`}>
                                            <Box size={24} />
                                        </div>
                                        <span className="badge bg-light text-muted border fw-normal">{m.version}</span>
                                    </div>
                                    <h5 className="fw-bold mb-1 text-truncate" title={m.nombre_modelo}>{m.nombre_modelo}</h5>
                                    <p className="text-muted small mb-3 text-capitalize opacity-75">{m.algoritmo}</p>
                                    <div className="d-flex align-items-center gap-2 text-muted small mb-4">
                                        <Calendar size={14}/> {new Date(m.created_at).toLocaleDateString()}
                                    </div>
                                    <button onClick={() => setSelectedModel(m)} className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center gap-2 py-2">
                                        <Play size={16} /> Usar Modelo
                                    </button>
                                </Card>
                            </div>
                        ))}
                    </div>
            ))}
        </div>
    );
}