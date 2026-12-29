import React from "react";
import { ChartNoAxesCombined, CheckCircle, Loader } from "lucide-react";
import VersionComparison from "./VersionComparison";
import EvaluationVisuals from "./EvaluationVisuals";
import { format, parameter } from "./trainingMetrics";

export default function EvaluationPanel({task, status, message, result, saved}) {
  if (!result) return <div className="ev-empty" role="status">
    {status === "training" ? <Loader className="spin-animation"/> : <ChartNoAxesCombined/>}
    <h5>{status === "training" ? "Entrenamiento en curso" : message ? "No se pudo entrenar" : "Resultados del entrenamiento"}</h5>
    {message || "Selecciona los datos y configura el algoritmo para ver la evaluación."}
  </div>;
  const {metrics:m, dataset_summary:summary, config} = result;
  return <div className="evaluation">
    <header><div><small><CheckCircle size={14}/> {saved ? "Versión guardada · "+saved.version : "Evaluación completada"}</small>
      <h4>{summary.dataset_name}</h4>
      <p>{parameter("algorithm",config.algorithm,task)} · {m.n_test ? m.n_train+" de entrenamiento y "+m.n_test+" de prueba" :
        summary.n_rows+" registros"} · {summary.n_features} variables · {result.duration_sec < 1 ? format(Math.round(result.duration_sec * 1000)) + " ms" : format(result.duration_sec) + " s"}</p></div>
      {saved && <div><VersionComparison run={saved}/></div>}
    </header>
    <EvaluationVisuals task={task} metrics={m} config={config} summary={summary}/>
    {!saved && <small>Puedes guardar esta evaluación durante una hora desde que terminó el entrenamiento.</small>}
  </div>;
}
