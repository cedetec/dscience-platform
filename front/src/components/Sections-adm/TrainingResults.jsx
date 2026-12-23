import React from "react";
import { ChartNoAxesColumn, SlidersHorizontal, CodeXml } from "lucide-react";
import "./TrainingResults.css";

import { indicators, params, format, parameter, configuration } from "./trainingMetrics";

function ConfusionMatrix({ data }) {
  const { labels, matrix } = data;
  if (!Array.isArray(labels) || !labels.length || !Array.isArray(matrix) ||
      matrix.length !== labels.length || !matrix.every(row => Array.isArray(row) &&
        row.length === labels.length && row.every(x => Number.isInteger(x) && x >= 0))) {
    return <p className="small mt-3">Matriz incompleta. Revisa los datos técnicos.</p>;
  }
  const hits = matrix.reduce((sum, row, i) => sum + row[i], 0);
  const total = matrix.reduce((sum, row) => row.reduce((acc, x) => acc + x, sum), 0);
  return (
    <div className="mt-3">
      <div className="d-flex justify-content-between align-items-baseline gap-2 flex-wrap">
        <strong>Matriz de confusión</strong>
        <span className="small">{hits} de {total} aciertos</span>
      </div>
      <p className="small text-muted mb-2">Filas reales y columnas predichas. La diagonal muestra los aciertos.</p>
      <div className="training-matrix" tabIndex={0} role="region" aria-label="Matriz de confusión">
        <table aria-label="Recuentos por clase real y predicha">
          <thead><tr><th scope="col">Real ↓ / Predicha →</th>
            {labels.map((label, i) => <th key={i} scope="col">{String(label)}</th>)}
          </tr></thead>
          <tbody>{matrix.map((row, i) => (
            <tr key={i}>
              <th scope="row">{String(labels[i])}</th>
              {row.map((value, j) => (
                <td key={j} className={value ? (i === j ? "hit" : "miss") : ""}>{value}</td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

export default function TrainingResults({ run }) {
  const { metrics, hyper, algoritmo, status } = run;
  const visible = indicators.filter(([key]) => Number.isFinite(metrics?.[key]));
  const config = configuration(run);
  const fields = [...new Set([...Object.keys(params), ...Object.keys(config)])]
    .filter(k => Object.hasOwn(config, k) && (config[k] == null || typeof config[k] !== "object"));
  const waiting = status === "RUNNING";
  return (
    <section className="training-results" aria-label="Métricas y resultados">
      <h5><ChartNoAxesColumn size={19}/> Métricas y resultados</h5>
      {visible.length ? (
        <div className="training-indicators">
          {visible.map(([key, label, hint, percent]) => (
            <div key={key}>
              <span>{label}</span>
              <strong>{format(metrics[key], percent)}</strong>
              <small>{hint}</small>
            </div>
          ))}
        </div>
      ) : (
        <p className="small text-muted">{waiting ? "Guardado en curso. Actualiza el historial para ver los resultados." :
          status === "FAILED" ? "El guardado falló. Revisa el mensaje de error." : "Sin indicadores disponibles para esta ejecución."}</p>
      )}
      {Number.isFinite(metrics?.n_classes) && (
        <p className="small mt-2 mb-0">{metrics.n_classes} clases. Los promedios macro dan el mismo peso a cada clase.</p>
      )}
      {metrics?.confusion_matrix && <ConfusionMatrix data={metrics.confusion_matrix} />}
      {fields.length > 0 && (
        <>
          <h5><SlidersHorizontal size={17}/> Hiperparámetros</h5>
          <dl>{fields.map(key => (
            <div key={key}><dt>{Object.hasOwn(params, key) ? params[key] : key}</dt><dd>{parameter(key, config[key], algoritmo)}</dd></div>
          ))}</dl>
        </>
      )}
      {(metrics || hyper) && (
        <details>
          <summary><CodeXml size={16}/> Datos técnicos (JSON)</summary>
          <pre>{JSON.stringify({ metrics, hyperparams: hyper }, null, 2)}</pre>
        </details>
      )}
    </section>
  );
}
