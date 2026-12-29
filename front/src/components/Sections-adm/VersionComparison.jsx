import React, { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Columns2, X } from "lucide-react";
import EvaluationVisuals from "./EvaluationVisuals";
import { getTrainingRun, getComparableVersions } from "../../services/ModelosService";
import { configuration, format, indicators, parameter, params } from "./trainingMetrics";
import "./VersionComparison.css";

const lowerBetter = new Set(["mae", "mse", "davies_bouldin", "duration", "bic", "aic", "inertia"]);
const descriptive = new Set(["n_clusters", "n_noise", "noise_ratio", "bias"]);
const number = value => value == null || value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
const date = value => value ? new Date(value).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "—";

function normalize(row) {
  const config = configuration({ hyper: row.hyperparams, metrics: row.metrics });
  if (!config.targetColumn && row.target_column && row.target_column !== "target_data") {
    config.targetColumn = row.target_column;
  }
  return { ...row, config, metrics: { ...row.metrics, duration: number(row.duration_sec) } };
}

function MetricRow({ indicator, a, b, comparable }) {
  const [key, label, hint, percent] = indicator;
  const left = number(a.metrics[key]);
  const right = number(b.metrics[key]);
  if (left == null && right == null) return null;
  const seconds = key === "duration";
  const neutral = descriptive.has(key);
  const lower = lowerBetter.has(key);
  const delta = left == null || right == null ? null : right - left;
  const roundedTime = seconds && (left === 0 || right === 0);
  const canRank = !neutral && comparable && !roundedTime && delta != null && delta !== 0;
  const improved = lower ? delta < 0 : delta > 0;
  const value = n => n == null ? "—" : format(n, percent) + (seconds ? " s" : "");
  const change = delta == null || roundedTime ? "—" : delta === 0 ? "Sin cambio" :
    (delta > 0 ? "+" : "−") + format(Math.abs(delta) * (percent ? 100 : 1)) +
    (percent ? " pp" : seconds ? " s" : "");
  return (
    <tr>
      <th scope="row" title={hint}>{label}
        {!neutral && <small>{lower ? "Menor es mejor" : "Mayor es mejor"}</small>}
      </th>
      <td>{value(left)}</td><td>{value(right)}</td>
      <td><span className={canRank ? (improved ? "vc-better" : "vc-worse") : ""}>
        {change}{canRank && <small>{improved ? "Mejora" : "Empeora"}</small>}
      </span></td>
    </tr>
  );
}

function ComparisonTable({ a, b }) {
  const sameData = a.dataset_path && a.dataset_path === b.dataset_path;
  const supervised = a.algoritmo !== "clustering";
  const warnings = [];
  if (!sameData) warnings.push("conjunto de datos distinto o sin identificar");
  if (a.n_rows !== b.n_rows || a.n_features !== b.n_features) warnings.push("dimensiones distintas");
  if (supervised && (!a.config.targetColumn || a.config.targetColumn !== b.config.targetColumn)) {
    warnings.push("objetivo distinto o desconocido");
  }
  if (supervised && (a.config.testSize == null || a.config.testSize !== b.config.testSize)) {
    warnings.push("partición de prueba distinta o desconocida");
  }
  if (!supervised && a.metrics.n_noise !== b.metrics.n_noise) warnings.push("distinto tratamiento del ruido");
  const keys = [...new Set([...Object.keys(params), ...Object.keys(a.config), ...Object.keys(b.config)])]
    .filter(key => Object.hasOwn(a.config, key) || Object.hasOwn(b.config, key));
  const metadata = [
    ["Conjunto de datos", a.dataset_name, b.dataset_name],
    ...(!sameData ? [["ID de datos", a.dataset_path, b.dataset_path]] : []),
    ["Filas", a.n_rows, b.n_rows], ["Variables", a.n_features, b.n_features],
    ["Clases", a.metrics.n_classes, b.metrics.n_classes],
  ].filter(([, x, y]) => x != null || y != null);
  const display = (row, key) => {
    const v = row.config[key];
    return v && typeof v === "object" ? JSON.stringify(v) : parameter(key, v, row.algoritmo);
  };
  const hasMetrics = indicators.some(([key]) => number(a.metrics[key]) != null || number(b.metrics[key]) != null);
  return (
    <div aria-live="polite">
      {warnings.length > 0 && <div className="alert alert-warning py-2 small" role="alert">
        Comparación orientativa por {warnings.join(", ")}. Se muestran diferencias sin calificar el rendimiento.
      </div>}
      <p className="vc-guide">Cambio de B respecto de A (B − A). Los porcentajes se comparan en puntos porcentuales (pp). El guion indica un dato no registrado.</p>
      <div className="vc-scroll" tabIndex={0} role="region" aria-label="Tabla comparativa">
        <table aria-label="Métricas e hiperparámetros por versión">
          <thead><tr><th scope="col">Indicador</th><th scope="col">A<span className="d-none d-sm-inline"> · Referencia</span></th>
            <th scope="col">B<span className="d-none d-sm-inline"> · Comparada</span></th><th scope="col">Cambio</th></tr></thead>
          <tbody>
            {!hasMetrics && <tr><td colSpan={4}>Sin métricas de evaluación guardadas.</td></tr>}
            {[...indicators, ["duration", "Duración", "Tiempo de ajuste registrado"]].map(indicator =>
              <MetricRow key={indicator[0]} {...{ indicator, a, b }} comparable={!warnings.length} />)}
            <tr className="vc-group"><th colSpan={4}>Datos e hiperparámetros</th></tr>
            {[...metadata, ...keys.map(key => [
              Object.hasOwn(params, key) ? params[key] : key, display(a, key), display(b, key),
              JSON.stringify(a.config[key]) !== JSON.stringify(b.config[key])
            ])].map(([label, x, y, changed = x !== y], i) => (
              <tr key={i} className={changed ? "vc-changed" : ""}>
                <th scope="row">{label}</th><td>{x ?? "—"}</td><td>{y ?? "—"}</td>
                <td>{changed ? "Diferente" : "Igual"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(a.metrics.duration === 0 || b.metrics.duration === 0) &&
        <p className="vc-guide mt-2">Una duración de 0 s puede deberse al redondeo de registros antiguos.</p>}
    </div>
  );
}

function VersionChart({ versions, pair }) {
  const choices = indicators.filter(([key]) =>
    versions.filter(row => number(row.metrics[key]) !== null).length >= 2);
  const [chosen, setChosen] = useState("");
  if (!choices.length) return null;
  const [key, label, , percent] = choices.find(([id]) => id === chosen) || choices[0];
  const series = versions.map(row => number(row.metrics[key]));
  const values = series.filter(value => value !== null);
  const min = Math.min(0, ...values);
  const max = percent ? 1 : Math.max(0, ...values);
  const position = value => 100 * (value - min) / (max - min || 1);

  return <section className="version-chart" aria-label="Evolución por versión">
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <h4 className="h6 fw-bold m-0">Evolución por versión</h4>
      <select className="form-select w-auto" aria-label="Métrica del gráfico" value={key}
        onChange={event => setChosen(event.target.value)}>
        {choices.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </div>
    <div className="version-series">
      {versions.map((row, index) => {
        const value = series[index];
        if (value === null) return null;
        return <div className="series-row" key={row.version_id} title={label}>
          <span>{row.version}</span>
          <div className="series-track" aria-hidden="true">
            <i style={{ left: position(Math.min(0, value)) + "%",
              width: Math.abs(position(value) - position(0)) + "%",
              opacity: pair.includes(index) ? 1 : .4 }} />
          </div>
          <strong>{format(value, percent)}</strong>
        </div>;
      })}
    </div>
  </section>;
}

function VersionEvaluation({ row, side, cache }) {
  const [detail, setDetail] = useState(() => cache.get(row.run_id));
  const [error, setError] = useState("");
  useEffect(() => {
    if (detail) return;
    const controller = new AbortController();
    getTrainingRun(row.run_id, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (String(data?.version_id) !== String(row.version_id) ||
          String(data?.run_id) !== String(row.run_id)) throw new Error();
      cache.set(row.run_id, data);
      setDetail(data);
    }).catch(() => {
      if (!controller.signal.aborted) setError("No se pudo cargar el gráfico. Vuelve a abrir la comparación.");
    });
    return () => controller.abort();
  }, [row, detail, cache]);
  const title = side + " · " + row.version;
  return <article className="evaluation" aria-label={title}>
    <div><b>{title}</b> · {parameter("algorithm", row.config.algorithm, row.algoritmo)}
      <small className="d-block">{row.dataset_name}</small></div>
    <EvaluationVisuals task={row.algoritmo} metrics={detail?.metrics || row.metrics}
      summary={row} config={row.config} pending={!detail && !error} error={error}/>
  </article>;
}

function ComparisonDialog({ run, onClose }) {
  const dialog = useRef(null);
  const cache = useRef(new Map());
  const [versions, setVersions] = useState(null);
  const [error, setError] = useState("");
  const [pair, setPair] = useState([0, 1]);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    getComparableVersions(run.run_id, controller.signal).then(rows => {
      if (controller.signal.aborted) return;
      const list = [...new Map(rows.map(r => [r.version_id, normalize(r)])).values()];
      const selected = list.findIndex(v => String(v.version_id) === String(run.version_id));
      if (selected < 0) throw new Error("Actualiza el historial para volver a seleccionar la versión.");
      // El servidor ordena de más reciente a más antigua.
      setPair(selected + 1 < list.length ? [selected + 1, selected] : [selected, selected - 1]);
      setVersions(list);
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof TypeError ? "No se pudo conectar al servidor." : e.message);
    });
    return () => controller.abort();
  }, [run.run_id, run.version_id]);

  return (
    <dialog ref={dialog} className="version-comparison" aria-labelledby="vc-title"
      onCancel={onClose}>
      <header>
        <div><small>Historial de modelos</small><h3 id="vc-title">Comparar versiones</h3>
          <strong>{run.nombre_modelo}</strong></div>
        <button className="btn btn-light" aria-label="Cerrar comparación" onClick={onClose}><X size={20}/></button>
      </header>
      <div className="vc-body">
        {error ? <p role="alert">{error}</p> : !versions ? <p role="status">Cargando versiones…</p> :
          versions.length < 2 ? <p>Solo hay una versión guardada con éxito. Al guardar otro entrenamiento, elige <b>Existente</b> y selecciona <b>{run.nombre_modelo}</b>.</p> : (
          <>
            <div className="vc-pickers">
              {pair.map((index, side) => (
                <label key={side}>
                  {side ? "B · Comparada" : "A · Referencia"}
                  <select className="form-select" value={index} onChange={e => {
                    const next = Number(e.target.value);
                    setPair(side ? [pair[0], next] : [next, pair[1]]);
                  }}>
                    {versions.map((row, i) => <option value={i} key={row.version_id} disabled={i === pair[1-side]}>
                      {row.version} · Run {row.run_id}
                    </option>)}
                  </select>
                  <small>{date(versions[index].started_at)}</small>
                </label>
              ))}
              <button className="btn btn-outline-primary" onClick={() => setPair([pair[1], pair[0]])}
                title="Intercambiar versiones" aria-label="Intercambiar versiones"><ArrowLeftRight size={18}/></button>
            </div>
            <div className="vc-evaluations">
              {pair.map((index, side) => <VersionEvaluation key={versions[index].run_id}
                row={versions[index]} side={side ? "B" : "A"} cache={cache.current}/>)}
            </div>
            <VersionChart versions={versions} pair={pair}/>
            <ComparisonTable a={versions[pair[0]]} b={versions[pair[1]]}/>
          </>
        )}
      </div>
    </dialog>
  );
}

export default function VersionComparison({ run }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-outline-primary w-100 mb-3" onClick={() => setOpen(true)}>
        <Columns2 size={17} className="me-2"/>Comparar versiones
      </button>
      {open && <ComparisonDialog run={run} onClose={() => setOpen(false)}/>}
    </>
  );
}
