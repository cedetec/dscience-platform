import React, { useState, useEffect, useMemo } from 'react';
import { Play, Box, Calendar, LayoutGrid, Search, Activity, Tag } from 'lucide-react';
import { getModelos } from '../../services/ModelosService';

// Vistas de Inferencia
import InferencePrediction from './Inference/InferencePrediction';
import InferenceClassification from './Inference/InferenceClassification';
import InferenceClustering from './Inference/InferenceClustering';

// ==========================================
// 1. Custom Hook para la lógica de datos
// ==========================================
const useModels = () => {
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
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
                setError("Fallo al conectar con el servidor de modelos.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    return { models, loading, error };
};

// ==========================================
// 2. Componente UI: Tarjeta de Modelo
// ==========================================
const ModelCard = ({ model, onSelect }) => {
    
    // Diccionario de traducción para los algoritmos
    const translatedAlgorithms = {
        'prediction': 'Predicción',
        'classification': 'Clasificación',
        'clustering': 'Clustering' // En ciencia de datos en español se suele mantener "Clustering" o puedes usar "Agrupamiento"
    };

    // Configuración visual según algoritmo
    const getBadgeStyle = (algo) => {
        switch(algo) {
            case 'prediction': return 'bg-info text-dark';
            case 'classification': return 'bg-primary';
            case 'clustering': return 'bg-secondary';
            default: return 'bg-dark';
        }
    };

    // Obtenemos el nombre en español, si no existe en el diccionario, mostramos el original
    const algoritmoEnEspanol = translatedAlgorithms[model.algoritmo] || model.algoritmo;

    return (
        <div className="card h-100 border-0 shadow-sm custom-hover-card">
            <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    {/* AQUI APLICAMOS LA TRADUCCIÓN */}
                    <span className={`badge ${getBadgeStyle(model.algoritmo)}`}>
                        {algoritmoEnEspanol}
                    </span>
                    <span className="badge bg-light text-dark border">v{model.version}</span>
                </div>
                
                <h5 className="card-title fw-bold text-truncate mb-3" title={model.nombre_modelo}>
                    {model.nombre_modelo}
                </h5>

                <div className="mt-auto">
                    <button 
                        onClick={() => onSelect(model)} 
                        className="btn btn-dark w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <Play size={16} /> Inicializar Inferencia
                    </button>
                </div>
            </div>
        </div>
    );
};
// ==========================================
// 3. Componente Principal: ModelHub
// ==========================================
export default function ModelHub({ initialFilter = 'all' }) {
    const { models, loading, error } = useModels();
    const [selectedModel, setSelectedModel] = useState(null);
    const [filter, setFilter] = useState(initialFilter);
    const [searchTerm, setSearchTerm] = useState("");

    // Sincronizar prop externa con estado local
    useEffect(() => {
        setFilter(initialFilter);
        setSelectedModel(null);
    }, [initialFilter]);

    // Lógica de filtrado memorizada para rendimiento
    const filteredModels = useMemo(() => {
        return models.filter(m => {
            const matchesFilter = filter === 'all' || m.algoritmo === filter;
            const matchesSearch = m.nombre_modelo.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesFilter && matchesSearch;
        });
    }, [models, filter, searchTerm]);

    // Renderizado de Inferencia 
    if (selectedModel) {
        const props = { model: selectedModel, onBack: () => setSelectedModel(null) };
        switch(selectedModel.algoritmo) {
            case 'prediction': return <InferencePrediction {...props} />;
            case 'classification': return <InferenceClassification {...props} />;
            case 'clustering': return <InferenceClustering {...props} />;
            default: return <div className="alert alert-danger m-4">Algoritmo no soportado</div>;
        }
    }

    return (
        <div className="container-fluid py-4" style={{maxWidth: '1400px'}}>
            {/* Header del Hub */}
            <div className="row mb-4 align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                    <h2 className="h3 fw-bold mb-1 text-dark">Panel Inferencia</h2>
                    <p className="text-muted mb-0">Explora y ejecuta inferencias en los modelos registrados.</p>
                </div>
                <div className="col-md-6">
                    <div className="d-flex gap-2 justify-content-md-end">
                        <div className="input-group w-auto shadow-sm">
                            <span className="input-group-text bg-white border-end-0">
                                <Search size={18} className="text-muted"/>
                            </span>
                            <input 
                                type="text" 
                                className="form-control border-start-0" 
                                placeholder="Buscar modelo..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {initialFilter === 'all' && (
                            <select 
                                className="form-select w-auto shadow-sm" 
                                value={filter} 
                                onChange={e => setFilter(e.target.value)}
                            >
                                <option value="all">Todos los algoritmos</option>
                                <option value="prediction">Predicción</option>
                                <option value="classification">Clasificación</option>
                                <option value="clustering">Clustering</option>
                            </select>
                        )}
                    </div>
                </div>
            </div>

            {/* Manejo de Estados */}
            {loading && (
                <div className="d-flex justify-content-center align-items-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            )}

            {!loading && error && (
                <div className="alert alert-danger text-center shadow-sm">
                    <Activity size={24} className="mb-2" />
                    <p className="mb-0">{error}</p>
                    <button className="btn btn-sm btn-outline-danger mt-3" onClick={() => window.location.reload()}>
                        Reintentar conexión
                    </button>
                </div>
            )}

            {/* Grid de Modelos */}
            {!loading && !error && (
                filteredModels.length === 0 ? (
                    <div className="text-center py-5 bg-white rounded-3 shadow-sm border">
                        <LayoutGrid size={48} className="text-muted mb-3 opacity-50"/>
                        <h5 className="fw-bold">No se encontraron modelos</h5>
                        <p className="text-muted">Intenta cambiar los filtros de búsqueda.</p>
                        <button className="btn btn-light" onClick={() => {setSearchTerm(''); setFilter('all');}}>
                            Limpiar Filtros
                        </button>
                    </div>
                ) : (
                    <div className="row g-4">
                        {filteredModels.map(m => (
                            <div key={m.id} className="col-sm-6 col-lg-4 col-xl-3">
                                <ModelCard model={m} onSelect={setSelectedModel} />
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}