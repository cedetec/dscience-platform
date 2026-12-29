import React, { useState } from "react";

import { CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";

import { indicators, format } from "./trainingMetrics";
import "./EvaluationPanel.css";

const palette = ["#365bb5", "#168579", "#bd621f", "#9253ac", "#397ea0", "#bb4760", "#677238"];
export const groupColor = id => id < 0 ? "#8892a4" : palette[id % palette.length];
const groupLabel = id => Number(id) < 0 ? "Ruido" : "Grupo " + id;

function Switch({ labels, value, change }) {
  return <div className="ev-switch">{labels.map((label, i) =>
    <button key={label} type="button" aria-pressed={value === Boolean(i)}
      onClick={() => change(Boolean(i))}>{label}</button>)}</div>;
}

function Bars({ rows, percent = false }) {
  const max = percent ? 1 : Math.max(1, ...rows.map(row => row.value));
  return <div className="ev-bars">{rows.map(({ label, value, color }) =>
    <div key={label}><span>{label}</span><div><i style={{width: 100 * value / max + "%", backgroundColor:color}}/></div>
      <b>{format(value, percent)}</b></div>)}</div>;
}

function Classification({ m }) {
  const [ratio, setRatio] = useState(false);
  const [selected, select] = useState(null);
  const { labels, matrix } = m.confusion_matrix;
  const totalCases = matrix.flat().reduce((sum, n) => sum + n, 0);
  const correct = matrix.reduce((sum, row, i) => sum + row[i], 0);
  const features = Object.entries(m.feature_importance || {}).filter(([, value]) => Number.isFinite(value) && value >= 0 && value <= 1).sort((a,b) => b[1]-a[1]);
  return <>
    <section>
      <header><h5>Matriz de confusión</h5><Switch labels={["Casos", "% por fila"]} value={ratio} change={setRatio}/></header>
      <p>Filas reales y columnas predichas. Selecciona una celda para interpretarla.</p>
      <div className="ev-matrix"><table><thead><tr><th>Real / Pred.</th>
        {labels.map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
        {matrix.map((row, i) => {
          const total = row.reduce((a,b) => a+b, 0);
          return <tr key={i}><th>{labels[i]}</th>{row.map((n,j) =>
            <td key={j} className={i === j ? "hit" : "miss"}><button type="button" aria-label={labels[i]+" como "+labels[j]+": "+n}
              aria-pressed={selected?.i === i && selected?.j === j}
              className={i === j ? "ev-hit" : ""} onClick={() => select({i,j,n})}>
              {ratio ? (total ? format(n/total,true) : "—") : n}
            </button></td>)}</tr>;
        })}</tbody></table></div>
      <aside>{selected ? <>Casos de «{labels[selected.i]}» clasificados como «{labels[selected.j]}» — <b>{selected.n}</b></> :
        <> <span>{correct} de {totalCases} aciertos</span> · {totalCases - correct} errores.</>}</aside>
    </section>
    {features.length > 0 && <section><h5>Importancia de las variables</h5>
      <p>Contribución relativa a la reducción de impureza del bosque.</p>
      <Bars rows={features.map(([label,value]) => ({label,value}))} percent/>
    </section>}
  </>;
}

function Plot({ data, x, y, groups = false, diagonal = false }) {
  const values = diagonal ? data.flatMap(p => [p.x,p.y]) : [];
  const limits = diagonal ? [Math.min(...values),Math.max(...values)] : ["auto","auto"];
  if (diagonal && limits[0] === limits[1]) { limits[0]--; limits[1]++; }
  return <div className="ev-plot">
    <small>{y}</small>
    <ResponsiveContainer width="100%" height={238}>
      <ScatterChart margin={{top:10, right:20, bottom:4, left:0}}>
        <CartesianGrid strokeDasharray="3 4" stroke="var(--edge)"/>
        <XAxis type="number" dataKey="x" name={x} domain={limits} tickFormatter={v => format(v)} fontSize={11}/>
        <YAxis type="number" dataKey="y" name={y} domain={limits} tickFormatter={v => format(v)} fontSize={11}/>
        {diagonal && <ReferenceLine stroke="currentColor" strokeDasharray="5 5" segment={limits.map(v => ({x:v,y:v}))}/>}
        {!diagonal && !groups && <ReferenceLine y={0} stroke="currentColor" ifOverflow="extendDomain"/>}
        <Tooltip content={({payload}) => {
          const point = payload?.[0]?.payload;
          return point ? <aside>{groups && <strong>{groupLabel(point.cluster)}<br/></strong>}
            {x} · {format(point.x)}<br/>{y} · {format(point.y)}</aside> : null;
        }}/>
        <Scatter data={data} fill="var(--accent)" opacity={0.77} isAnimationActive={false}>
          {groups && data.map((p,i) => <Cell key={i} fill={groupColor(p.cluster)}/>)}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
    <div className="text-center">{x}</div>
  </div>;
}

function Prediction({m}) {
  const [residuals, toggle] = useState(false);
  const {counts, edges} = m.errors || {};
  return <>
    <section><header><h5>Diagnóstico de errores</h5>
      <Switch labels={["Real y estimado", "Residuos"]} value={residuals} change={toggle}/></header>
      <p>{residuals ? "Residuo positivo indica una subestimación." : "La diagonal indica una predicción exacta."} Se muestran {m.scatter_data.length} de {m.n_test ?? "—"} casos.</p>
      <Plot diagonal={!residuals} x={residuals ? "Estimación" : "Valor real"} y={residuals ? "Real menos estimación" : "Estimación"}
        data={m.scatter_data.map(({real,pred}) => residuals ? {x:pred,y:real-pred} : {x:real,y:pred})}/>
    </section>
    {m.errors && <section><h5>Distribución del error absoluto</h5><p>Casos de prueba por intervalo de error en unidades del objetivo.</p>
      <Bars rows={counts.map((value,i) => ({label:format(edges[i])+" – "+format(edges[i+1]),value}))}/>
      {Number.isFinite(m.bias) && <aside>{m.bias > 0 ? "Sobreestimación" : m.bias < 0 ? "Subestimación" : "Sin sesgo"} en promedio · {format(Math.abs(m.bias))}</aside>}
    </section>}
  </>;
}

function Clustering({m, summary}) {
  const counts = {...m.group_sizes};
  if (m.n_noise) counts[-1] = m.n_noise;
  return <>
    <section><h5>Mapa de grupos</h5><p>Proyección PCA de {m.scatter_data.length} de {summary.n_rows ?? "—"} registros.</p>
      <Plot data={m.scatter_data} groups x="Componente 1" y={summary.n_features > 1 ? "Componente 2" : "Una dimensión"}/>
    </section>
    <section><h5>Tamaño de los grupos</h5><p>Distribución del total de registros.</p>
      <Bars rows={Object.entries(counts).map(([id,value]) => ({label:groupLabel(id),value,color:groupColor(id)}))}/>
      <aside>{m.silhouette == null ? "Silueta no disponible. Se necesitan al menos dos grupos y más registros que grupos." :
        m.silhouette_n ? "Silueta calculada con "+m.silhouette_n+" registros." : ""} {m.n_noise != null && "Las métricas de separación excluyen el ruido."}</aside>
    </section>
  </>;
}


const finite = Number.isFinite;
const count = x => Number.isInteger(x) && x >= 0;
const vector = (a, valid) => Array.isArray(a) && a.length > 0 && a.every(valid);

function Charts({task, m, summary}) {
  const cm = m.confusion_matrix;
  if (task === "classification" && cm) {
    if (!vector(cm.labels, x => typeof x === "string" || finite(x)) ||
        !vector(cm.matrix, row => vector(row, count) && row.length === cm.labels.length) ||
        cm.matrix.length !== cm.labels.length) {
      return <small>Matriz incompleta. Revisa los datos técnicos.</small>;
    }
    return <Classification m={m}/>;
  }
  if (task === "prediction" && vector(m.scatter_data, p => finite(p?.real) && finite(p?.pred))) {
    const valid = vector(m.errors?.counts, count) && vector(m.errors.edges, finite) &&
      m.errors.edges.length === m.errors.counts.length + 1;
    return <Prediction m={valid ? m : {...m, errors:null}}/>;
  }
  if (task === "clustering" && vector(m.scatter_data, p => finite(p?.x) && finite(p?.y) && Number.isInteger(p?.cluster))
      && m.group_sizes && Object.values(m.group_sizes).every(count)) {
    return <Clustering m={m} summary={summary}/>;
  }
  return <small>Esta versión no incluye los datos necesarios para dibujar los gráficos.</small>;
}

export default function EvaluationVisuals({task, metrics:m, config = {}, summary = {}, pending = false, error}) {
  const primary = task === "classification" ? ["accuracy","precision_macro","recall_macro","f1_macro"] :
    task === "prediction" ? ["mae","mse","r2_score","bias"] :
    ["n_clusters","silhouette","davies_bouldin", {kmeans:"inertia", gmm:"bic", dbscan:"noise_ratio"}[config.algorithm] || "calinski_harabasz"];

  const keys = primary.filter(key => Object.hasOwn(m,key));
  const extra = indicators.filter(([key]) => !keys.includes(key) && finite(m[key]));
  if (!keys.length) keys.push(...extra.splice(0).map(([key]) => key));
  return <>
    {keys.length > 0 && <section className="ev-kpi">{keys.map(key => {
      const [,label,description,percent] = indicators.find(row => row[0] === key);
      return <div key={key}><b>{label}</b><strong>{finite(m[key]) ? format(m[key],percent) : "—"}</strong><small>{description}</small></div>;
    })}</section>}
    {pending ? <small role="status">Cargando gráficos…</small> : error ? <small role="alert">{error}</small> :
      <div className="ev-charts"><Charts task={task} m={m} summary={summary}/></div>}
    {extra.length > 0 && <details><summary>Otros indicadores</summary>
      {extra.map(([key,label,hint,percent]) => <p key={key} title={hint}>{label} · <b>{format(m[key],percent)}</b></p>)}
    </details>}
    {task === "classification" && <small>Los promedios macro dan el mismo peso a cada clase.</small>}
    {task === "prediction" && m.r2_score === null && <small>R² requiere al menos dos valores reales distintos.</small>}
  </>;
}
