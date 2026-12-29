import React from "react";
import { ChartNoAxesColumn, SlidersHorizontal, CodeXml } from "lucide-react";
import "./TrainingResults.css";

import { indicators, params, parameter, configuration } from "./trainingMetrics";

import EvaluationVisuals from "./EvaluationVisuals";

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
      {visible.length || metrics?.confusion_matrix || metrics?.scatter_data ? (
        <div className="evaluation">
          <EvaluationVisuals task={algoritmo || (metrics.confusion_matrix ? "classification" : undefined)}
            metrics={metrics} config={config} summary={run}/>
        </div>
      ) : (
        <p className="small text-muted">{waiting ? "Guardado en curso. Actualiza el historial para ver los resultados." :
          status === "FAILED" ? "El guardado falló. Revisa el mensaje de error." : "Sin indicadores disponibles para esta ejecución."}</p>
      )}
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
