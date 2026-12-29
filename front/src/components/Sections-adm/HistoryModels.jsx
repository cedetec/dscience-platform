import "./HistoryModels.css";
import { trainingFailure } from "../../services/executionMessages";
import { format } from "./trainingMetrics";
import VersionComparison from "./VersionComparison";
import TrainingResults from "./TrainingResults";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, RefreshCw, Filter, CalendarDays, Info, User, ExternalLink } from "lucide-react";
import { getTrainingRuns, getTrainingRun } from "../../services/ModelosService";

const BadgeAlg = ({ alg }) => {
  const a = String(alg ?? "").toLowerCase();
  return <span className="badge algorithm-label">{{ prediction: "Predicción", classification: "Clasificación", clustering: "Agrupamiento" }[a] || "—"}</span>;
};

const BadgeStatus = ({ status }) => {
  const s = String(status ?? "").toUpperCase();
  const cls =
    s === "SUCCESS"
      ? "bg-success"
      : s === "FAILED"
      ? "bg-danger"
      : s === "RUNNING"
      ? "bg-warning text-dark"
      : "bg-secondary";
  return <span className={`badge ${cls}`}>{{ SUCCESS: "Guardado", FAILED: "Fallido", RUNNING: "En curso" }[s] || "Sin estado"}</span>;
};

const safeJson = (v) => {
  if (v == null) return null;
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }
  return v;
};

export default function AdminTrainingHistory({ onNavigate }) {
  const detailPanel = useRef(null);
  const latestRequest = useRef(0);
  const [runs, setRuns] = useState([]);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [detail, setDetail] = useState(null);

  const [query, setQuery] = useState("");
  const [algFilter, setAlgFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState(""); // yyyy-mm-dd
  const [dateTo, setDateTo] = useState("");     

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const listRequest = useRef(0);
  const fetchRuns = useCallback(async () => {
    const request = ++listRequest.current;
    setLoading(true);
    setError(null);
    try {
      const from = dateFrom ? `${dateFrom}T00:00:00` : undefined;
      const to = dateTo ? `${dateTo}T23:59:59` : undefined;

      const data = await getTrainingRuns({
        algoritmo: algFilter,
        status: statusFilter,
        from,
        to,
        q: query?.trim() || undefined,
        limit: 200,
        offset: 0,
      });

      if (request !== listRequest.current) return;
      const rows = data ?? [];
      setRuns(rows);
      setSelectedRunId(id => rows.some(r => r.run_id === id) ? id : null);
      // La lista omite los puntos. Conserva el detalle completo de una versión ya guardada.
      setDetail(previous => previous?.status === "SUCCESS" && rows.some(row =>
        row.run_id === previous.run_id && row.version_id === previous.version_id) ? previous : null);
    } catch (e) {
      if (request !== listRequest.current) return;
      console.error(e);
      setError("No se pudo cargar el historial (training_runs).");
    } finally {
      if (request === listRequest.current) setLoading(false);
    }
  }, [query, algFilter, statusFilter, dateFrom, dateTo]);

  const loadDetail = async (runId) => {
    const request = ++latestRequest.current;
    setSelectedRunId(runId);
    setDetail(null);
    setDetailLoading(true);
    try {
      const d = await getTrainingRun(runId);
      if (request === latestRequest.current) setDetail(d);
    } catch (e) {
      if (request !== latestRequest.current) return;
      console.error(e);
      setError("No se pudo cargar el detalle del entrenamiento.");
    } finally {
      if (request === latestRequest.current) setDetailLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchRuns, 300);
    return () => clearTimeout(timer);
  }, [fetchRuns]);

  useEffect(() => {
    if (detail && window.matchMedia?.("(max-width: 1199px)").matches) {
      detailPanel.current?.scrollIntoView({ block: "start" });
    }
  }, [detail]);

  const selectedRow = useMemo(
    () => (runs ?? []).find((r) => r.run_id === selectedRunId) ?? null,
    [runs, selectedRunId]
  );

  const detailView = useMemo(() => {
    const src = detail?.run_id === selectedRunId ? detail : selectedRow;
    if (!src) return null;

    const requestPayload = safeJson(src.request_payload);
    const hyper = safeJson(src.hyperparams);
    
    let inferredTarget = src.target_column;
    if (!inferredTarget || inferredTarget === "target_data") {
      inferredTarget = requestPayload?.targetColumn || requestPayload?.config?.targetColumn
        || hyper?.targetColumn || src.target_column;
    }

    return {
      ...src,
      target_column: inferredTarget, 
      hyper,
      metrics: safeJson(src.metrics),
      request_payload: requestPayload,
    };
  }, [detail, selectedRow, selectedRunId]);

  return (
    <div className="container-fluid py-4 training-history" style={{ maxWidth: 1600 }}>
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Historial de entrenamientos</h2>
          <p className="text-muted mb-0">
            Filtra por tipo y fecha, y revisa hiperparámetros y métricas.
          </p>
        </div>

        <button
          className="btn btn-outline-dark d-flex align-items-center gap-2"
          onClick={fetchRuns}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Cargando..." : "Refrescar"}
        </button>
      </div>

      {/* Barra de filtros */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <div className="history-filters">
          <div className="history-filter">
            <label htmlFor="history-query" className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
              <Search size={14} /> Buscar
            </label>
            <input
              className="form-control"
              placeholder="Nombre, versión o Run ID..."
              id="history-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="history-filter">
            <label htmlFor="history-algFilter" className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
              <Filter size={14} /> Tipo de modelo
            </label>
            <select
              className="form-select"
              id="history-algFilter"
              value={algFilter}
              onChange={(e) => setAlgFilter(e.target.value)}
            >
              <option value="all">Todos</option>
              <option value="prediction">Predicción</option>
              <option value="classification">Clasificación</option>
              <option value="clustering">Clustering</option>
            </select>
          </div>
          <div className="history-filter">
            <label htmlFor="history-statusFilter" className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
              <Filter size={14} /> Estado
            </label>
            <select
              className="form-select"
              id="history-statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos</option>
              <option value="SUCCESS">Guardado</option>
              <option value="FAILED">Fallido</option>
              <option value="RUNNING">En curso</option>
            </select>
          </div>
          <div className="history-filter">
            <label htmlFor="history-dateFrom" className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
              <CalendarDays size={14} /> Desde
            </label>
            <input
              type="date"
              className="form-control"
              id="history-dateFrom"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div className="history-filter">
            <label htmlFor="history-dateTo" className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
              <CalendarDays size={14} /> Hasta
            </label>
            <input
              type="date"
              className="form-control"
              id="history-dateTo"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
          <small className="text-muted">
            Mostrando <b>{runs.length}</b>
          </small>

          <button
            className="btn btn-light border"
            onClick={() => {
              setQuery("");
              setAlgFilter("all");
              setStatusFilter("all");
              setDateFrom("");
              setDateTo("");
              setSelectedRunId(null);
              setDetail(null);
            }}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <div>{error}</div>
          <button className="btn btn-sm btn-light" onClick={() => setError(null)}>
            Cerrar
          </button>
        </div>
      )}

      <div className="row g-4">
        {/* LISTA */}
        <div className={detailView ? "col-xl-5 run-index" : "col-12"}>
          <div className="card border-0 shadow-sm">
            <div className="card-body p-0">
              {loading ? (
                <div className="p-5 text-center text-muted">Cargando historial...</div>
              ) : runs.length === 0 ? (
                <div className="p-5 text-center text-muted">No hay registros para los filtros aplicados.</div>
              ) : (
                <div className="table-responsive history-table">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Modelo</th>
                        <th>Tipo</th>
                        <th>Versión y estado</th>
                        <th>Usuario</th>
                        <th>Inicio</th>
                        <th className="text-end">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {runs.map((r) => (
                        <tr
                          key={r.run_id}
                          style={{ cursor: "pointer" }}
                          className={selectedRunId === r.run_id ? "table-active" : ""}
                          onClick={() => loadDetail(r.run_id)}
                        >
                          <td>
                            <div className="fw-bold text-truncate" style={{ maxWidth: 250 }}>
                              {r.nombre_modelo || safeJson(r.request_payload)?.nombreModelo || "Entrenamiento sin nombre"}
                            </div>
                            <small className="text-muted">Ejecución {r.run_id}</small>
                          </td>
                          <td><BadgeAlg alg={r.algoritmo} /></td>
                          <td>
                            <span className="badge bg-light text-muted border">
                              {r.version ?? "Sin versión"}
                            </span><div className="mt-1"><BadgeStatus status={r.status} /></div>
                          </td>
                          
                          <td>
                            <div className="d-flex align-items-center gap-2">
                                <User size={14} className="text-muted" />
                                <span className="small text-truncate" style={{ maxWidth: 100 }} title={r.creador_nombre || "Desconocido"}>
                                    {r.creador_nombre || "Sistema"}
                                </span>
                            </div>
                          </td>

                          <td className="text-muted small">
                            {r.started_at ? new Date(r.started_at).toLocaleString("es-CL") : "—"}
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                loadDetail(r.run_id);
                              }}
                            >
                              <Info size={14} /> Ver
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DETALLE */}
        <div ref={detailPanel} className={detailView ? "col-xl-7" : "d-none"} style={{ scrollMarginTop: 80 }}>
          <div className="card border-0 shadow-sm">
            <div className="card-body text-start text-break">
              {!detailView ? (
                <div className="text-center text-muted py-5">
                  Selecciona un entrenamiento para ver el detalle.
                </div>
              ) : detailLoading ? (
                <div className="text-center text-muted py-5">Cargando detalle...</div>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h4 className="fw-bold mb-1">{detailView.nombre_modelo || detailView.request_payload?.nombreModelo || "Entrenamiento sin nombre"}</h4>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <BadgeAlg alg={detailView.algoritmo} />
                        <span className="badge bg-light text-muted border">{detailView.version ?? "Sin versión guardada"}</span>
                        <BadgeStatus status={detailView.status} />
                      </div>
                    </div>
                    <button className="btn btn-light border flex-shrink-0" onClick={() => { setSelectedRunId(null); setDetail(null); }}>
                      Cerrar
                    </button>
                  </div>

                  {detailView.status === "SUCCESS" && detailView.version_id != null && (
                    <VersionComparison key={detailView.run_id} run={detailView} />
                  )}

                  {detailView.status === "FAILED" && (() => {
                    const { title, action } = trainingFailure(detailView.error_message);
                    return <div className="alert alert-danger small" role="alert">
                      <strong>{title}</strong>
                      <p className="mb-1">{action}</p>
                      <span>Ejecución {detailView.run_id}</span>
                    </div>;
                  })()}

                  {(detailView.version_changes || detailView.version_reason) && (
                    <section className="border rounded p-3 mb-3 small" aria-label="Comentario de versión">
                      <h5 className="h6 mb-2">Comentario de versión</h5>
                      {detailView.version_changes && <><strong>Qué cambió</strong>
                        <p className="mb-2" style={{ whiteSpace: "pre-wrap" }}>{detailView.version_changes}</p></>}
                      {detailView.version_reason && <><strong>Por qué</strong>
                        <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>{detailView.version_reason}</p></>}
                    </section>
                  )}

                  {detailView.status !== "FAILED" && <TrainingResults key={detailView.run_id} run={detailView} />}

                  <details className="history-context mt-3" open={detailView.status === "FAILED" ? undefined : true}>
                    <summary>Datos de la ejecución</summary>
                    <dl>
                      <div><dt>Entrenado por</dt><dd>{detailView.creador_nombre || "Sistema"}</dd></div>
                      {detailView.started_at && <div><dt>Inicio</dt><dd>{new Date(detailView.started_at).toLocaleString("es-CL")}</dd></div>}
                      {detailView.duration_sec != null && <div><dt>Duración</dt><dd>{format(Number(detailView.duration_sec))} s</dd></div>}
                      {detailView.dataset_name && <div><dt>Conjunto de datos</dt><dd>
                        {onNavigate ? <button type="button" className="btn btn-link p-0 text-start"
                          onClick={() => onNavigate("archivos", { highlightDataset: detailView.dataset_name, datasetId: detailView.dataset_path })}>
                          {detailView.dataset_name} <ExternalLink size={14} />
                        </button> : detailView.dataset_name}
                      </dd></div>}
                      {detailView.n_rows != null && <div><dt>Filas / Variables</dt><dd>{detailView.n_rows} / {detailView.n_features ?? "—"}</dd></div>}
                      {detailView.target_column && <div><dt>Objetivo</dt><dd>{detailView.target_column}</dd></div>}
                    </dl>
                  </details>
                  {detailView.status === "FAILED" && detailView.hyper && (
                    <details className="history-context mt-2">
                      <summary>Configuración del intento</summary>
                      <TrainingResults key={detailView.run_id} run={detailView} />
                    </details>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}