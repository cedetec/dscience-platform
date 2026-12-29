import InferenceNote from "./InferenceNote";
import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  Layers,
  PlayCircle,
  Users,
  FileText,
  ChevronDown,
} from "lucide-react";
import { inferenceFailure } from "../../../services/executionMessages";
import { inferirModelo } from "../../../services/ModelosService";
import * as XLSX from "xlsx";

export default function InferenceClustering({ model, onBack }) {
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const CLUSTER_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  const safeModelName = useMemo(() => {
    const base = (model?.nombre_modelo ?? "modelo").toString().trim();
    return base.replace(/[^\w-]+/g, "_").slice(0, 80);
  }, [model]);

  const validateFile = (f) => {
    if (!f) return "Debes seleccionar un archivo.";
    const name = (f.name ?? "").toLowerCase();
    const okExt = name.endsWith(".csv") || name.endsWith(".xlsx");
    if (!okExt) return "Formato no soportado. Solo se permite .csv o .xlsx";
    if (f.size === 0) return "El archivo está vacío.";
    const maxMB = 25;
    if (f.size > maxMB * 1024 * 1024)
      return `El archivo supera el límite recomendado (${maxMB} MB).`;
    return null;
  };

  const handlePredict = async () => {
    const msg = validateFile(file);
    if (msg) {
      setError(msg);
      setInfo(null);
      return;
    }

    setLoading(true);
    setResults(null);
    setError(null);
    setInfo("Procesando inferencia de clustering...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("execution_note", note.trim());
      formData.append("version_id", model.id);
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const currentUser = JSON.parse(userStr);
        formData.append("usuario_id", currentUser.id);
      } else {
        setError("Vuelve a iniciar sesión para ejecutar la segmentación.");
        return;
      }
      const res = await inferirModelo(formData);
      const preview = res?.preview ?? [];

      if (!Array.isArray(preview) || preview.length === 0) {
        setResults([]);
        setInfo(null);
        setError("No hay resultados para mostrar. Revisa que el archivo tenga filas debajo de los encabezados.");
        return;
      }

      if (!Object.prototype.hasOwnProperty.call(preview[0], "Predicción")) {
        setResults(preview);
        setInfo(null);
        setError("No pudimos mostrar los grupos asignados. Comprueba la versión del modelo y, si el problema continúa, contacta a soporte.");
        return;
      }

      setResults(preview);
      setInfo("Inferencia completada correctamente.");
    } catch (e) {
      setInfo(null);
      setError(inferenceFailure(e));
    } finally {
      setLoading(false);
    }
  };

  // ------------------ Excel export ------------------
  const handleExportExcel = () => {
    if (!results?.length) return;
    const ws = XLSX.utils.json_to_sheet(results);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Segmentacion");
    XLSX.writeFile(wb, `Clusters_${safeModelName}.xlsx`);
  };

  // ------------------ CSV/PDF export ------------------
  const toCsv = (rows) => {
    if (!rows?.length) return "";
    const headers = Object.keys(rows[0]);

    const escape = (val) => {
      if (val === null || val === undefined) return "";
      const s = String(val);
      const escaped = s.replace(/"/g, '""');
      return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
    };

    const lines = [
      headers.map(escape).join(","),
      ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
    ];
    return lines.join("\n");
  };

  const downloadBlob = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    if (!results?.length) return;
    downloadBlob(
      toCsv(results),
      `Reporte_Clustering_${safeModelName}.csv`,
      "text/csv;charset=utf-8;"
    );
    setExportOpen(false);
  };

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const handleExportPdf = () => {
    if (!results?.length) return;

    const headers = Object.keys(results[0]);
    const rowsHtml = results
      .slice(0, 500)
      .map(
        (row) => `
          <tr>
            ${headers
              .map((h) => {
                const v = row[h];
                const formatted =
                  typeof v === "number" ? v.toFixed(2) : (v ?? "").toString();
                const cls = h === "Predicción" ? "pred" : "";
                return `<td class="${cls}">${escapeHtml(formatted)}</td>`;
              })
              .join("")}
          </tr>
        `
      )
      .join("");

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Reporte_Clustering_${safeModelName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
            h1 { margin: 0 0 6px; font-size: 20px; }
            .meta { color: #475569; font-size: 12px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
            th { background: #f8fafc; }
            .pred { font-weight: 700; color: #16a34a; }
            .note { margin-top: 10px; color: #64748b; font-size: 11px; }
            @media print { body { padding: 0; } .note { display: none; } }
          </style>
        </head>
        <body>
          <h1>Reporte de Inferencia - Clustering</h1>
          <div class="meta">
            <div><b>Modelo:</b> ${escapeHtml(model?.nombre_modelo ?? "")}</div>
            <div><b>Versión:</b> ${escapeHtml(String(model?.version ?? ""))}</div>
            <div><b>Generado:</b> ${escapeHtml(new Date().toLocaleString())}</div>
          </div>

          <table>
            <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="note">Nota: el reporte incluye hasta 500 filas en el PDF.</div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `;

    const w = window.open("", "_blank");
    if (!w) {
      alert("Tu navegador bloqueó la ventana emergente. Permite popups para exportar PDF.");
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();

    setExportOpen(false);
  };

  const getVisibleColumns = (row) => {
    return Object.keys(row).filter((k) => k !== "Predicción" && k !== "ID_Grupo" && k !== "Nombre Grupo");
  };

  return (
    <div className="container-fluid py-4" style={{ maxWidth: "1200px" }}>
      <button
        onClick={onBack}
        className="btn btn-link text-decoration-none mb-3 p-0 text-muted d-flex align-items-center gap-2"
      >
        <ArrowLeft size={18} /> Volver a modelos
      </button>

      {/* Mensajes UI */}
      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <div>{error}</div>
          <button className="btn btn-sm btn-light" onClick={() => setError(null)}>
            Cerrar
          </button>
        </div>
      )}
      {info && !error && (
        <div className="alert alert-info d-flex justify-content-between align-items-center">
          <div>{info}</div>
          <button className="btn btn-sm btn-light" onClick={() => setInfo(null)}>
            Cerrar
          </button>
        </div>
      )}

      <div className="card border-0 shadow-sm p-4 mb-4 border-start border-4 border-success">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <Layers className="text-success" /> Segmentación: {model.nombre_modelo}
            </h3>
            <p className="text-muted small mb-0">Asigna nuevos datos a los grupos (clusters) existentes.</p>
          </div>
          <span className="badge bg-light text-muted border">{model.version}</span>
        </div>

        <div className="d-flex flex-column flex-sm-row gap-3 align-items-stretch align-items-sm-end mt-4">
          <div className="flex-grow-1">
            <label className="form-label small fw-bold text-muted">
              Archivo de entrada (CSV o XLSX)
            </label>
            <input
              type="file"
              aria-label="Archivo de entrada"
              disabled={loading}
              className="form-control"
              onChange={(e) => { setFile(e.target.files[0]); setError(null); setInfo(null); setResults(null); }}
              accept=".csv,.xlsx"
            />
          </div>
          <button
            onClick={handlePredict}
            disabled={!file || loading}
            className="btn btn-success text-white fw-bold px-4 d-flex align-items-center gap-2"
          >
            {loading ? "Procesando..." : (
              <>
                <PlayCircle size={18} /> Asignar Grupos
              </>
            )}
          </button>
        </div>
        <InferenceNote note={note} onChange={setNote} disabled={loading} />
      </div>

      {results && (
        <div className="animate__animated animate__fadeIn">
          <div className="card border-0 shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <Users className="text-success" size={20} />
                <h5 className="fw-bold mb-0">Datos Segmentados</h5>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  onClick={handleExportExcel}
                  className="btn btn-outline-success btn-sm d-flex align-items-center gap-2"
                  disabled={!results?.length}
                >
                  <Download size={16} /> Descargar Excel
                </button>

                <div className="position-relative">
                  <button
                    type="button"
                    onClick={() => setExportOpen((v) => !v)}
                    className="btn btn-outline-dark btn-sm d-flex align-items-center gap-2"
                    disabled={!results?.length}
                  >
                    <FileText size={16} /> Exportar reporte <ChevronDown size={16} />
                  </button>

                  {exportOpen && (
                    <div
                      className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-sm p-2"
                      style={{ minWidth: 180, zIndex: 50 }}
                    >
                      <button className="btn btn-light w-100 text-start" onClick={handleExportCsv}>
                        Descargar CSV
                      </button>
                      <button className="btn btn-light w-100 text-start mt-1" onClick={handleExportPdf}>
                        Exportar a PDF (imprimir)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!results.length ? (
              <div className="text-center py-4 text-muted">No hay resultados para mostrar.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover table-sm small align-middle">
                  <thead className="table-light">
                    <tr>
                      <th className="text-success">Grupo Asignado</th>
                      {getVisibleColumns(results[0]).map((k) => (
                        <th key={k} className="text-muted fw-normal">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {results.map((row, i) => {
                      const predValue = row?.["Predicción"];
                      const groupId = row?.["ID_Grupo"]; 
                      const colorIndex = groupId !== undefined && !isNaN(groupId) 
                            ? Number(groupId) 
                            : (isNaN(predValue) ? i : Number(predValue));
                            
                      const color = CLUSTER_COLORS[Math.abs(colorIndex) % CLUSTER_COLORS.length];

                      return (
                        <tr key={i}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div style={{ minWidth: 10, width: 10, height: 10, borderRadius: "50%", backgroundColor: color }} />
                              <span className="fw-bold">
                                {!isNaN(predValue) ? `Grupo ${predValue}` : predValue}
                              </span>
                            </div>
                          </td>

                          {getVisibleColumns(row).map((k, j) => (
                              <td key={j} className="text-muted">
                                {row[k]}
                              </td>
                            ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}