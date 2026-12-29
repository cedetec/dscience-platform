import React, { useState, useEffect, useMemo } from 'react';
import { Play, LayoutGrid, Search, Activity } from 'lucide-react';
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
                setError("No pudimos cargar los modelos. Comprueba tu conexión y vuelve a intentarlo.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    return { models, loading, error };
};

// ==========================================
const labels = {
    prediction: "Predicción",
    classification: "Clasificación",
    clustering: "Clustering",
};

function ModelDirectory({ groups, onSelect }) {
    const [selectedKey, setSelectedKey] = useState(null);
    const [activeKey, versions] = groups.find(([key]) => key === selectedKey) || groups[0];
    const model = versions[0];
    return (
        <div className="model-directory">
            <nav className="model-index" aria-label="Modelos disponibles">
                <h3>Modelos disponibles <small>({groups.length})</small></h3>
                {groups.map(([key, rows]) => (
                    <button key={key} aria-pressed={key === activeKey} onClick={() => setSelectedKey(key)}>
                        <strong>{rows[0].nombre_modelo}</strong>
                        <small>{labels[rows[0].algoritmo]} · {rows.length === 1 ? "1 versión" : rows.length + " versiones"}</small>
                    </button>
                ))}
            </nav>
            <section className="version-list">
                <small>{labels[model.algoritmo]}</small>
                <h2>{model.nombre_modelo}</h2>
                {versions.map((row, index) => (
                    <div className="version-entry" key={row.id}>
                        <div>
                            <strong>{row.version}</strong>
                            {index === 0 && <span className="badge">Más reciente</span>}
                            {row.created_at && <small>{new Date(row.created_at).toLocaleString("es-CL", {
                                dateStyle: "long", timeStyle: "short"
                            })}</small>}
                        </div>
                        <button className={index === 0 ? "btn btn-primary" : "btn btn-light"}
                            onClick={() => onSelect(row)}>
                            <Play size={16} /> Ejecutar inferencia
                        </button>
                    </div>
                ))}
            </section>
        </div>
    );
}

export default function ModelHub({ initialFilter = 'all' }) {
    const { models, loading, error } = useModels();
    const [selectedModel, setSelectedModel] = useState(null);
    const [filter, setFilter] = useState(initialFilter);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        setFilter(initialFilter);
        setSelectedModel(null);
    }, [initialFilter]);

    const filteredModels = useMemo(() => {
        return models.filter(m => {
            const matchesFilter = filter === 'all' || m.algoritmo === filter;
            const matchesSearch = m.nombre_modelo.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesFilter && matchesSearch;
        });
    }, [models, filter, searchTerm]);

    const groupedModels = useMemo(() => {
        const groups = new Map();
        filteredModels.forEach(model => {
            const key = model.modelo_id == null ? "version-" + model.id : "model-" + model.modelo_id;
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(model);
        });
        return [...groups.entries()];
    }, [filteredModels]);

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
            <div className="row mb-4 align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                    <h2 className="h3 fw-bold mb-1 text-dark">Inferencia</h2>
                    <p className="text-muted mb-0">Selecciona el modelo y la versión que usarás con tus datos.</p>
                </div>
                <div className="col-md-6">
                    <div className="d-flex flex-wrap gap-2 justify-content-md-end">
                        <div className="input-group w-auto shadow-sm">
                            <span className="input-group-text bg-white border-end-0">
                                <Search size={18} className="text-muted"/>
                            </span>
                            <input 
                                type="text" 
                                className="form-control border-start-0" 
                                placeholder="Buscar modelo…" aria-label="Buscar modelo"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {initialFilter === 'all' && (
                            <select 
                                className="form-select w-auto shadow-sm" 
                                aria-label="Tipo de modelo" value={filter}
                                onChange={e => setFilter(e.target.value)}
                            >
                                <option value="all">Todos los tipos</option>
                                <option value="prediction">Predicción</option>
                                <option value="classification">Clasificación</option>
                                <option value="clustering">Clustering</option>
                            </select>
                        )}
                    </div>
                </div>
            </div>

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

            {!loading && !error && (
                filteredModels.length === 0 ? (
                    <div className="text-center py-5 bg-white rounded-3 shadow-sm border">
                        <LayoutGrid size={48} className="text-muted mb-3 opacity-50"/>
                        <h5 className="fw-bold">No se encontraron modelos</h5>
                        <p className="text-muted">Intenta cambiar los filtros de búsqueda.</p>
                        <button className="btn btn-light" onClick={() => {setSearchTerm(''); setFilter(initialFilter);}}>
                            Limpiar Filtros
                        </button>
                    </div>
                ) : (
                    <ModelDirectory groups={groupedModels} onSelect={setSelectedModel} />
                )
            )}
        </div>
    );
}
