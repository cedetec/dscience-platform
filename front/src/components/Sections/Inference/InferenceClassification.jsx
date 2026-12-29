import InferenceNote from "./InferenceNote";
import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  Tag,
  CheckCircle,
  FileText,
  ChevronDown,
} from "lucide-react";
import { inferenceFailure } from "../../../services/executionMessages";
import { inferirModelo } from "../../../services/ModelosService";
import * as XLSX from "xlsx";

export default function InferenceClassification({ model, onBack }) {
  const [error, setError] = useState(null);
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  const safeModelName = useMemo(() => {
    const base = (model?.nombre_modelo ?? "modelo").toString().trim();
    return base.replace(/[^\w-]+/g, "_").slice(0, 80);
  }, [model]);

  const handlePredict = async () => {
    if (!file) return;

    setError(null);
    setLoading(true);
    setResults(null);
    setStats(null);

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
        setError("Vuelve a iniciar sesión para ejecutar la clasificación.");
        return;
      }
      const res = await inferirModelo(formData);
      const preview = res?.preview ?? [];

      setResults(preview);

      if (preview.length > 0) {
        const counts = {};
        preview.forEach((row) => {
          const label = row?.["Predicción"] ?? "Sin etiqueta";
          counts[label] = (counts[label] || 0) + 1;
        });
        setStats(counts);
      }
    } catch (e) {
      setError(inferenceFailure(e));
    } finally {
      setLoading(false);
    }
  };

  // ---------- Excel ----------
  const handleExportExcel = () => {
    if (!results?.length) return;
    const ws = XLSX.utils.json_to_sheet(results);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Clasificacion");
    XLSX.writeFile(wb, `Clasificacion_${safeModelName}.xlsx`);
  };

  // ---------- CSV / PDF ----------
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
      `Reporte_Clasificacion_${safeModelName}.csv`,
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
          <title>Reporte_Clasificacion_${safeModelName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
            h1 { margin: 0 0 6px; font-size: 20px; }
            .meta { color: #475569; font-size: 12px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
            th { background: #f8fafc; }
            .pred { font-weight: 700; color: #b45309; } /* tono warning */
            .note { margin-top: 10px; color: #64748b; font-size: 11px; }
            @media print { body { padding: 0; } .note { display: none; } }
          </style>
        </head>
        <body>
          <h1>Reporte de Inferencia - Clasificación</h1>
          <div class="meta">
            <div><b>Modelo:</b> ${escapeHtml(model?.nombre_modelo ?? "")}</div>
            <div><b>Versión:</b> ${escapeHtml(String(model?.version ?? ""))}</div>
            <div><b>Generado:</b> ${escapeHtml(new Date().toLocaleString())}</div>
          </div>

          <table>
            <thead>
              <tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="note">Nota: el reporte incluye hasta 500 filas en el PDF.</div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `;

    const w = window.open("", "_blank");
    if (!w) {
      alert(
        "Tu navegador bloqueó la ventana emergente. Permite popups para exportar PDF."
      );
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();

    setExportOpen(false);
  };

  return (
    <div className="container-fluid py-4" style={{ maxWidth: "1200px" }}>
      <button
        onClick={onBack}
        className="btn btn-link text-decoration-none mb-3 p-0 text-muted d-flex align-items-center gap-2"
      >
        <ArrowLeft size={18} /> Volver a modelos
      </button>

      <div className="card border-0 shadow-sm p-4 mb-4 border-start border-4 border-warning">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <Tag className="text-warning" /> Clasificación: {model.nombre_modelo}
            </h3>
            <p className="text-muted small mb-0">
              Sube nuevos datos para que el modelo asigne etiquetas automáticamente.
            </p>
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
              onChange={(e) => { setFile(e.target.files[0]); setError(null); setResults(null); setStats(null); }}
              accept=".csv,.xlsx"
            />
          </div>
          <button
            onClick={handlePredict}
            disabled={!file || loading}
            className="btn btn-warning text-dark fw-bold px-4 d-flex align-items-center gap-2"
          >
            {loading ? "Clasificando..." : (
              <>
                <CheckCircle size={18} /> Clasificar
              </>
            )}
          </button>
        </div>
        <InferenceNote note={note} onChange={setNote} disabled={loading} />
      </div>

      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {results?.length === 0 && <p className="alert alert-warning" role="status">No hay resultados para mostrar. Revisa que el archivo tenga filas debajo de los encabezados.</p>}
      {results?.length > 0 && (
        <div className="animate__animated animate__fadeIn">
          {stats && (
            <div className="d-flex gap-3 mb-3 overflow-auto">
              {Object.entries(stats).map(([key, count]) => (
                <div
                  key={key}
                  className="card border-0 shadow-sm px-3 py-2 d-flex flex-row align-items-center gap-3"
                >
                  <div className="rounded-circle bg-warning bg-opacity-25 p-2 text-warning fw-bold">
                    {key.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="h5 fw-bold mb-0">{count}</div>
                    <small
                      className="text-muted text-uppercase"
                      style={{ fontSize: "0.65rem" }}
                    >
                      {key}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="card border-0 shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 className="fw-bold mb-0">Resultados (Vista Previa)</h5>

              <div className="d-flex align-items-center gap-2">
                <button
                  onClick={handleExportExcel}
                  className="btn btn-success btn-sm d-flex align-items-center gap-2 fw-medium"
                >
                  <Download size={16} /> Descargar Excel
                </button>

                <div className="position-relative">
                  <button
                    type="button"
                    onClick={() => setExportOpen((v) => !v)}
                    className="btn btn-outline-dark btn-sm d-flex align-items-center gap-2"
                  >
                    <FileText size={16} /> Exportar reporte <ChevronDown size={16} />
                  </button>

                  {exportOpen && (
                    <div
                      className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-sm p-2"
                      style={{ minWidth: 180, zIndex: 50 }}
                    >
                      <button
                        className="btn btn-light w-100 text-start"
                        onClick={handleExportCsv}
                      >
                        Descargar CSV
                      </button>
                      <button
                        className="btn btn-light w-100 text-start mt-1"
                        onClick={handleExportPdf}
                      >
                        Exportar a PDF (imprimir)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover table-sm small align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="bg-warning bg-opacity-10 text-dark">Predicción</th>
                    {results[0]?.hasOwnProperty("Confianza") && <th>Confianza</th>}
                    {Object.keys(results[0] ?? {})
                      .filter((k) => k !== "Predicción" && k !== "Confianza")
                      .map((k) => (
                        <th key={k} className="text-muted fw-normal">
                          {k}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, i) => (
                    <tr key={i}>
                      <td className="fw-bold text-dark">
                        <span className="badge bg-warning text-dark border border-warning bg-opacity-25 rounded-pill px-3">
                          {row["Predicción"]}
                        </span>
                      </td>

                      {row?.hasOwnProperty("Confianza") && (
                        <td className="text-muted">
                          {typeof row["Confianza"] === "number"
                            ? `${(row["Confianza"] * 100).toFixed(1)}%`
                            : row["Confianza"]}
                        </td>
                      )}

                      {Object.entries(row)
                        .filter(([k]) => k !== "Predicción" && k !== "Confianza")
                        .map(([k, v], j) => (
                          <td key={j} className="text-muted">
                            {v}
                          </td>
                        ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-center mt-2">
              <small className="text-muted fst-italic">
                Mostrando primeros {results.length} registros. Descarga el Excel/CSV para ver todo.
              </small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}