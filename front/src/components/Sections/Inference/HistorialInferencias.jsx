import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Search, X } from "lucide-react";
import * as XLSX from "xlsx";
import { getHistorialInferencias, getDetalleInferencia, saveInferenceNote } from "../../../services/ModelosService";
import InferenceNote from "./InferenceNote";
import "./InferenceHistory.css";

const PAGE_SIZE = 25;
const taskLabels = { prediction: "Predicción", classification: "Clasificación", clustering: "Agrupamiento" };

function exportResults(rows, columns, item, format) {
  const name = (item.nombre_modelo || "Modelo").replace(/[^\w-]+/g, "_");
  const cell = (value) => {
    if (value == null) return "";
    if (typeof value === "object") return JSON.stringify(value);
    if (format === "csv" && typeof value === "string" && /^[\t\r\n =+\-@]/.test(value)) return "'" + value;
    return value;
  };
  const sheet = XLSX.utils.aoa_to_sheet([columns.map(cell), ...rows.map(row => columns.map(key => cell(row[key])))]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Resultados");
  XLSX.writeFile(book, `Reporte_${name}_${item.inferencia_id}.${format}`);
}

function InferenceDetail({ item, canEdit, close, updateNote }) {
  const dialog = useRef(null);
  const [rows, setRows] = useState(item.mongo_detail_ref ? null : []);
  const [resultsError, setResultsError] = useState("");
  const [page, setPage] = useState(0);
  const [note, setNote] = useState(item.execution_note || "");
  const [saving, setSaving] = useState(false);
  const [noteError, setNoteError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!item.mongo_detail_ref) return;
    const controller = new AbortController();
    getDetalleInferencia(item.inferencia_id, controller.signal)
      .then(response => {
        if (!controller.signal.aborted) setRows(Array.isArray(response.data?.details) ? response.data.details : []);
      })
      .catch(error => {
        if (!controller.signal.aborted) setResultsError(error.message);
      });
    return () => controller.abort();
  }, [item.inferencia_id, item.mongo_detail_ref]);

  const columns = useMemo(() => rows ? [...new Set(rows.flatMap(row => Object.keys(row)))] : [], [rows]);
  const saveNote = async event => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setNoteError("");
    setSaved(false);
    try {
      const data = await saveInferenceNote(item.inferencia_id, note.trim());
      setNote(data.execution_note || "");
      updateNote(item.inferencia_id, data.execution_note);
      setSaved(true);
    } catch (error) {
      setNoteError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} className="inference-detail" aria-labelledby="inference-detail-title" onCancel={close}>
      <header className="inference-detail-heading">
        <div>
          <h2 id="inference-detail-title" className="h5 mb-1">{item.nombre_modelo}</h2>
          <small className="text-muted">{item.version} · Inferencia {item.inferencia_id}</small>
        </div>
        <button className="btn btn-light" aria-label="Cerrar resultados" onClick={close}><X size={18} /></button>
      </header>
      <div className="p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h3 className="h6 mb-0">Resultados {rows?.length > 0 && <span className="text-muted">· {rows.length} filas</span>}</h3>
          {rows?.length > 0 && <div className="d-flex flex-wrap gap-2">
            {["xlsx", "csv"].map(format => (
              <button key={format} className="btn btn-outline-dark btn-sm"
                onClick={() => exportResults(rows, columns, item, format)}>
                <Download size={14} className="me-1" /> Descargar {format === "xlsx" ? "Excel" : "CSV"}
              </button>
            ))}
          </div>}
        </div>
        {resultsError ? <p className="alert alert-danger" role="alert">{resultsError}</p> :
          !rows ? <p role="status">Cargando resultados…</p> :
          rows.length === 0 ? <p className="text-muted">Esta inferencia no tiene resultados guardados.</p> :
          <>
            <div className="table-responsive inference-detail-table" role="region" tabIndex={0} aria-label="Resultados de la inferencia">
              <table className="table table-sm table-striped align-middle mb-0">
                <thead><tr>{columns.map(key => <th key={key} scope="col">{key}</th>)}</tr></thead>
                <tbody>{rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((row, index) => (
                  <tr key={page * PAGE_SIZE + index}>{columns.map(key => (
                    <td key={key}>{row[key] == null ? "—" : typeof row[key] === "object" ? JSON.stringify(row[key]) : String(row[key])}</td>
                  ))}</tr>
                ))}</tbody>
              </table>
            </div>
            <div className="d-flex justify-content-between align-items-center gap-2 my-2">
              <button className="btn btn-light btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
              <small aria-live="polite">{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, rows.length)} de {rows.length}</small>
              <button className="btn btn-light btn-sm" disabled={(page + 1) * PAGE_SIZE >= rows.length}
                onClick={() => setPage(page + 1)}>Siguiente</button>
            </div>
          </>}
        {canEdit ? (
          <form className="border-top pt-2" onSubmit={saveNote}>
            <InferenceNote note={note} disabled={saving} onChange={value => { setNote(value); setSaved(false); }} />
            {noteError && <p role="alert" className="text-danger small mt-2">{noteError}</p>}
            <button className="btn btn-primary btn-sm mt-2" disabled={saving || note.trim() === (item.execution_note || "")}>
              {saving ? "Guardando…" : "Guardar nota"}
            </button>
            {saved && <span role="status" className="small text-success ms-2">Nota guardada.</span>}
          </form>
        ) : <section className="border-top pt-3">
          <h3 className="h6">Nota de la inferencia</h3>
          <p className="inference-note mb-0">{item.execution_note || "Sin nota"}</p>
        </section>}
      </div>
    </dialog>
  );
}

export default function HistorialInferencias() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const admin = Number(user.rol_id) === 1;

  useEffect(() => {
    const controller = new AbortController();
    getHistorialInferencias(controller.signal)
      .then(data => { if (!controller.signal.aborted) setItems(data); })
      .catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, []);

  const query = search.trim().toLocaleLowerCase("es-CL");
  const visible = items?.filter(item => [item.nombre_modelo, item.nombre_usuario, item.execution_note]
    .some(value => value?.toLocaleLowerCase("es-CL").includes(query)));
  const selected = items?.find(item => item.inferencia_id === selectedId);

  return (
    <section className="container-fluid py-3" style={{ maxWidth: "1300px" }}>
      <header className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
        <div>
          <h2 className="h3 fw-bold mb-1">Historial de inferencias</h2>
          <p className="text-muted mb-0">Consulta resultados, descargas y notas de ejecuciones anteriores.</p>
        </div>
        <div className="input-group w-auto">
          <span className="input-group-text bg-white"><Search size={16} /></span>
          <input type="search" className="form-control" placeholder="Buscar modelo o nota…"
            aria-label="Buscar en inferencias" value={search} onChange={event => setSearch(event.target.value)} />
        </div>
      </header>
      {error ? <p className="alert alert-danger" role="alert">{error}</p> :
        !items ? <p role="status">Cargando historial…</p> :
        !visible.length ? <p className="text-muted">No se encontraron inferencias.</p> :
        <div className="card border-0 shadow-sm">
          <div className="table-responsive inference-history-table" role="region" tabIndex={0} aria-label="Historial de inferencias">
            <table className="table table-hover align-middle mb-0">
              <thead><tr>
                <th scope="col">Fecha</th>{admin && <th scope="col">Usuario</th>}
                <th scope="col">Modelo</th><th scope="col">Nota</th><th scope="col">Acciones</th>
              </tr></thead>
              <tbody>{visible.map(item => (
                <tr key={item.inferencia_id}>
                  <td>{new Date(item.created_at).toLocaleString("es-CL")}</td>
                  {admin && <td>{item.nombre_usuario}</td>}
                  <td><strong>{item.nombre_modelo}</strong><br />
                    <small className="text-muted">{taskLabels[item.tipo_problema]} · {item.version}</small>
                  </td>
                  <td><span className="inference-note-preview">{item.execution_note || "Sin nota"}</span></td>
                  <td><button className="btn btn-outline-primary btn-sm" onClick={() => setSelectedId(item.inferencia_id)}>
                    {item.mongo_detail_ref ? "Ver resultados" : "Ver detalle"}
                  </button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>}
      {selected && <InferenceDetail key={selectedId} item={selected} close={() => setSelectedId(null)}
        canEdit={String(user.id) === String(selected.usuario_id)}
        updateNote={(id, note) => setItems(previous => previous.map(item =>
          item.inferencia_id === id ? { ...item, execution_note: note } : item))} />}
    </section>
  );
}
