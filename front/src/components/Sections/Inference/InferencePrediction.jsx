import React, { useMemo, useState } from "react";
import { ArrowLeft, Download, FileText, ChevronDown, AlertTriangle, CheckCircle2 } from "lucide-react";
import { inferirModelo } from "../../../services/ModelosService";
import * as XLSX from "xlsx";

export default function InferencePrediction({ model, onBack }) {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);

  // UI feedback
  const [status, setStatus] = useState(null);
  // status: { type: 'success'|'warning'|'danger'|'info', title: string, message: string }

  const safeModelName = useMemo(() => {
    const base = model?.nombre_modelo ?? "modelo";
    return base.replace(/[^\w\-]+/g, "_");
  }, [model]);

  // Si tienes columnas esperadas en el modelo, úsalo aquí:
  // Ej: model.feature_columns = ["col1","col2",...]
  const expectedColumns = useMemo(() => {
    // Ajusta el nombre del campo según tu backend
    return model?.feature_columns ?? model?.expected_columns ?? null;
  }, [model]);

  // ------------------ helpers UI ------------------
  const setOk = (title, message) => setStatus({ type: "success", title, message });
  const setWarn = (title, message) => setStatus({ type: "warning", title, message });
  const setErr = (title, message) => setStatus({ type: "danger", title, message });
  const clearStatus = () => setStatus(null);

  // ------------------ File validations ------------------
  const MAX_MB = 20;

  const validateFileMeta = (f) => {
    if (!f) return { ok: false, msg: "Debes seleccionar un archivo." };

    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) {
      return { ok: false, msg: "Formato no soportado. Sube un archivo .csv o .xlsx." };
    }

    const sizeMb = f.size / (1024 * 1024);
    if (sizeMb > MAX_MB) {
      return { ok: false, msg: `Archivo demasiado grande (${sizeMb.toFixed(1)} MB). Máximo ${MAX_MB} MB.` };
    }

    return { ok: true };
  };

  // ------------------ Parse headers (CSV/XLSX) ------------------
  const readTextFile = (f) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = () => reject(new Error("No se pudo leer el archivo."));
      r.readAsText(f);
    });

  const readArrayBuffer = (f) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error("No se pudo leer el archivo."));
      r.readAsArrayBuffer(f);
    });

  const parseCsvHeaders = (text) => {
    // toma primera línea no vacía
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (!lines.length) return [];
    const first = lines[0];

    // separador simple: coma/; (si tiene ; y no tiene coma, usa ;)
    const delim = first.includes(";") && !first.includes(",") ? ";" : ",";
    const raw = first.split(delim).map((s) => s.trim().replace(/^"|"$/g, ""));
    // limpia vacíos
    return raw.filter(Boolean);
  };

  const parseXlsxHeaders = (wb) => {
    const firstSheetName = wb.SheetNames?.[0];
    if (!firstSheetName) return [];
    const ws = wb.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    if (!rows.length) return [];
    const headerRow = rows[0].map((v) => String(v).trim()).filter(Boolean);
    return headerRow;
  };

  const getHeadersFromFile = async (f) => {
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (ext === "csv") {
      const text = await readTextFile(f);
      return parseCsvHeaders(text);
    }
    if (ext === "xlsx") {
      const buf = await readArrayBuffer(f);
      const wb = XLSX.read(buf, { type: "array" });
      return parseXlsxHeaders(wb);
    }
    return [];
  };

  const validateHeaders = (headers) => {
    if (!headers || headers.length === 0) {
      return { ok: false, msg: "No se detectaron columnas (cabecera vacía). Revisa que el archivo tenga encabezados." };
    }

    // Si tienes columnas esperadas, valida faltantes
    if (expectedColumns && Array.isArray(expectedColumns) && expectedColumns.length > 0) {
      const setH = new Set(headers.map((h) => h.trim()));
      const missing = expectedColumns.filter((c) => !setH.has(String(c).trim()));

      if (missing.length) {
        const show = missing.slice(0, 10).join(", ");
        return {
          ok: false,
          msg: `El archivo no coincide con el modelo. Faltan ${missing.length} columnas requeridas (ej: ${show}${missing.length > 10 ? ", ..." : ""}).`,
        };
      }
    }

    return { ok: true };
  };

  // ------------------ Predict ------------------
  const handlePredict = async () => {
    clearStatus();
    setResults(null);

    const meta = validateFileMeta(file);
    if (!meta.ok) {
      setErr("Archivo inválido", meta.msg);
      return;
    }

    setLoading(true);
    try {
      // Pre-validación de columnas
      const headers = await getHeadersFromFile(file);
      const hv = validateHeaders(headers);
      if (!hv.ok) {
        setErr("Estructura de archivo incorrecta", hv.msg);
        setLoading(false);
        return;
      }

      // OK -> enviar al backend
      const formData = new FormData();
      formData.append("file", file);
      formData.append("version_id", model.id);

      const res = await inferirModelo(formData);

      const preview = res?.preview;
      if (!preview || !Array.isArray(preview) || preview.length === 0) {
        setWarn(
          "Inferencia sin resultados",
          "La inferencia se ejecutó, pero el backend no devolvió una vista previa. Revisa el archivo o la configuración del modelo."
        );
        return;
      }

      setResults(preview);
      setOk("Inferencia completada", `Se procesó el archivo correctamente. Filas en vista previa: ${preview.length}.`);
    } catch (e) {
      // Manejo de error “humano”
      const backendMsg =
        e?.response?.data?.detail ||
        e?.response?.data?.message ||
        e?.message ||
        "Ocurrió un error desconocido.";

      setErr("No se pudo ejecutar la inferencia", backendMsg);
    } finally {
      setLoading(false);
    }
  };

  // ------------------ Excel export ------------------
  const handleExportExcel = () => {
    if (!results?.length) return;
    const ws = XLSX.utils.json_to_sheet(results);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Predicciones");
    XLSX.writeFile(wb, `Prediccion_${safeModelName}.xlsx`);
  };

  // ------------------ CSV/PDF export (igual que antes) ------------------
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
    downloadBlob(toCsv(results), `Reporte_${safeModelName}.csv`, "text/csv;charset=utf-8;");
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
              const formatted = typeof v === "number" ? v.toFixed(2) : (v ?? "").toString();
              const cls = h === "Valor_Predicho" ? "pred" : "";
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
          <title>Reporte_${safeModelName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
            h1 { margin: 0 0 6px; font-size: 20px; }
            .meta { color: #475569; font-size: 12px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
            th { background: #f8fafc; }
            .pred { font-weight: 700; color: #2563eb; }
            .note { margin-top: 10px; color: #64748b; font-size: 11px; }
            @media print { body { padding: 0; } .note { display: none; } }
          </style>
        </head>
        <body>
          <h1>Reporte de Inferencia - Predicción</h1>
          <div class="meta">
            <div><b>Modelo:</b> ${escapeHtml(model?.nombre_modelo ?? "")}</div>
            <div><b>Versión:</b> ${escapeHtml(String(model?.version ?? ""))}</div>
            <div><b>Generado:</b> ${escapeHtml(new Date().toLocaleString())}</div>
          </div>
          <table>
            <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="note">Nota: el PDF incluye hasta 500 filas.</div>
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

  return (
    <div className="container-fluid py-4" style={{ maxWidth: "1200px" }}>
      <button onClick={onBack} className="btn btn-link text-decoration-none mb-3 p-0 text-muted">
        <ArrowLeft size={18} className="me-1" /> Volver a mis modelos
      </button>

      {/* ALERTS */}
      {status && (
        <div className={`alert alert-${status.type} d-flex align-items-start gap-2`} role="alert">
          {status.type === "success" ? (
            <CheckCircle2 size={18} className="mt-1" />
          ) : (
            <AlertTriangle size={18} className="mt-1" />
          )}
          <div>
            <div className="fw-bold">{status.title}</div>
            <div>{status.message}</div>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm p-4 mb-4">
        <h3 className="fw-bold text-primary mb-1">Predicción: {model.nombre_modelo}</h3>
        <p className="text-muted mb-0">
          Sube un archivo CSV/Excel con las mismas columnas usadas en el entrenamiento.
        </p>

        <div className="d-flex gap-3 align-items-end mt-3">
          <div className="flex-grow-1">
            <label className="form-label small fw-bold">Archivo de Entrada</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                setResults(null);
                clearStatus();
                if (f) {
                  const meta = validateFileMeta(f);
                  if (!meta.ok) setErr("Archivo inválido", meta.msg);
                  else setWarn("Archivo listo", "Ahora puedes ejecutar la inferencia (Predecir Valor).");
                }
              }}
              accept=".csv, .xlsx"
            />
            <small className="text-muted">
              Máximo {MAX_MB}MB. Requiere cabecera con columnas.{" "}
              {expectedColumns?.length ? "(Validación de columnas habilitada para este modelo)" : ""}
            </small>
          </div>

          <button onClick={handlePredict} disabled={!file || loading} className="btn btn-primary px-4 fw-bold">
            {loading ? "Validando y procesando..." : "Predecir Valor"}
          </button>
        </div>
      </div>

      {results && results.length > 0 && (
        <div className="card border-0 shadow-sm p-4 animate__animated animate__fadeIn">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Resultados (Vista Previa)</h5>

            <div className="d-flex gap-2 align-items-center">
              <button onClick={handleExportExcel} className="btn btn-success btn-sm d-flex align-items-center gap-2">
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
                    <button className="btn btn-light w-100 text-start" onClick={handleExportCsv}>
                      Descargar CSV
                    </button>
                    <button className="btn btn-light w-100 text-start mt-1" onClick={handleExportPdf}>
                      Descargar PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover table-sm small">
              <thead className="table-light">
                <tr>
                  {Object.keys(results[0]).map((k) => (
                    <th key={k} className={k === "Valor_Predicho" ? "text-primary" : ""}>
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((row, i) => (
                  <tr key={i}>
                    {Object.entries(row).map(([k, v], j) => (
                      <td key={j} className={k === "Valor_Predicho" ? "fw-bold text-primary" : ""}>
                        {typeof v === "number" ? v.toFixed(2) : v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}