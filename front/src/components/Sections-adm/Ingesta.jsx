import React, { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { handleUpload } from "../../hooks/ingesta";

const ALLOWED = [".csv", ".txt", ".pdf", ".png", ".jpg", ".jpeg", ".xlsx"];
const MAX_MB = 10;
const MAX_PREVIEW_ROWS = 100;

function Ingesta() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [csvData, setCsvData] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [totalRows, setTotalRows] = useState(null);


  const inputRef = useRef(null);

  const acceptAttr = useMemo(
    () => ALLOWED.join(","),
    []
  );

  const isAllowed = (file) => {
    const name = file.name.toLowerCase();
    const extOk = ALLOWED.some((ext) => name.endsWith(ext));
    const sizeOk = file.size <= MAX_MB * 1024 * 1024;
    return extOk && sizeOk;
  };

  const normalize = (incoming) => {
    // quita duplicados por nombre+tamaño
    const map = new Map();
    [...files, ...incoming].forEach((f) => {
      const key = `${f.name}##${f.size}`;
      if (!map.has(key)) map.set(key, f);
    });
    return [...map.values()];
  };

  const handleAddFiles = (fileList) => {
    const incoming = Array.from(fileList).filter(isAllowed);
    if (incoming.length === 0) {
      alert(`Archivo no soportado o > ${MAX_MB}MB. Permitidos: ${ALLOWED.join(" ")}`);
      return;
    }
    const merged = normalize(incoming);
    setFiles(merged);
    if (!selectedFile && merged.length) {
      handleSelectFile(merged[0]);
    }
  };

  const handleFileChange = (e) => handleAddFiles(e.target.files);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleAddFiles(e.dataTransfer.files);
  };

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    // parsea CSV sólo si aplica
    const isCsv =
      file.type.includes("csv") || file.name.toLowerCase().endsWith(".csv");
    if (isCsv) {
      // 1) Preview limitado
      Papa.parse(file, {
        header: true,
        preview: MAX_PREVIEW_ROWS,
        skipEmptyLines: true,
        complete: (result) => {
          setCsvData({
            rows: result.data,
            columns: result.meta.fields || [],
          });
        },
        error: () => setCsvData(null),
      });

      // 2) Conteo total en streaming (sin guardar las filas)
      let count = 0;
      setTotalRows(null);
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        worker: true,
        step: () => { count++; },
        complete: () => setTotalRows(count),
      });
    } else {
      setCsvData(null);
      setTotalRows(null);
    }
  };

  const handleRemoveFile = (file) => {
    const updated = files.filter((f) => f !== file);
    setFiles(updated);
    if (selectedFile === file) setSelectedFile(updated[0] || null);
  };

  const formatSize = (bytes) =>
    bytes < 1024
      ? `${bytes} B`
      : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  const renderPreview = () => {
    if (!selectedFile)
      return <p className="text-secondary m-0">Selecciona un archivo para ver la vista previa.</p>;

    const isImg = selectedFile.type.startsWith("image/");
    const isPdf = selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf");
    const isCsv = selectedFile.type.includes("csv") || selectedFile.name.toLowerCase().endsWith(".csv");
    const isTxt = selectedFile.type.includes("text") || selectedFile.name.toLowerCase().endsWith(".txt");

    if (isImg) {
      return (
        <img
          src={URL.createObjectURL(selectedFile)}
          alt="preview"
          className="img-fluid rounded shadow-sm"
          style={{ maxHeight: 600, objectFit: "contain" }}
        />
      );
    } else if (isPdf) {
      return (
        <embed
          src={URL.createObjectURL(selectedFile)}
          type="application/pdf"
          width="100%"
          height="600px"
          className="border rounded"
        />
      );
    } else if (isCsv && csvData) {
      return (
        <>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="mb-0">{selectedFile.name}</h6>
            <small className="text-muted">
              {csvData.rows.length} filas (previas)
              {typeof totalRows === "number" ? ` de ${totalRows} filas` : " de … filas"} · {csvData.columns.length} columnas · {formatSize(selectedFile.size)}
            </small>
          </div>
          <div className="table-responsive table-scroll">
            <table className="table table-sm table-striped align-middle mb-0">
              <thead className="sticky-head">
                <tr>
                  {csvData.columns.map((col, i) => (
                    <th key={i}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {csvData.rows.map((row, i) => (
                  <tr key={i}>
                    {csvData.columns.map((col, j) => (
                      <td key={j}>{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <small className="text-secondary d-block mt-2">
            Vista previa limitada a {MAX_PREVIEW_ROWS} filas para mejorar el rendimiento.
          </small>
        </>
      );
    } else if (isTxt) {
      return (
        <object
          data={URL.createObjectURL(selectedFile)}
          type="text/plain"
          width="100%"
          height="400px"
          className="border rounded"
        >
          Tu navegador no puede mostrar este archivo de texto.
        </object>
      );
    } else {
      return <p className="m-0">No se puede previsualizar este tipo de archivo.</p>;
    }
  };

  return (
    <main className="container-fluid mt-4">
      <div className="row g-4">
        {/* 📁 Sidebar */}
        <div className="col-12 col-lg-3">
          <div className="card h-100">
            <div className="card-header d-flex align-items-center gap-2">
              <span role="img" aria-label="folder">📂</span>
              <div>
                <h6 className="mb-0">Data Explorer</h6>
                <small className="text-secondary">Sube y previsualiza datasets</small>
              </div>
            </div>

            <div className="card-body">
              {/* formatos permitidos */}
              <label className="form-label text-secondary d-block mb-1">Formatos permitidos</label>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {ALLOWED.map((ext) => (
                  <span key={ext} className="badge rounded-pill text-bg-light border">
                    {ext}
                  </span>
                ))}
              </div>
              <small className="text-secondary d-block mb-3">Máx. {MAX_MB} MB por archivo</small>

              {/* Dropzone */}
              <div
                className={`dropzone mb-3 ${dragOver ? "dragover" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                role="button"
              >
                <div className="dz-inner text-center">
                  <div className="fs-1 mb-1">☁️⬆️</div>
                  <p className="mb-1">Arrastra tus archivos aquí</p>
                  <small className="text-secondary">o</small><br/>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm mt-2"
                    onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
                  >
                    Buscar archivos
                  </button>
                  <input
                    ref={inputRef}
                    type="file"
                    multiple
                    accept={acceptAttr}
                    onChange={handleFileChange}
                    className="d-none"
                  />
                </div>
              </div>

              {/* lista de archivos */}
              <ul className="list-group">
                {files.map((file) => {
                  const active = file === selectedFile;
                  return (
                    <li
                      key={`${file.name}-${file.size}`}
                      className={`list-group-item d-flex justify-content-between align-items-center sidebar-file ${active ? "active" : ""}`}
                    >
                      <div
                        className="flex-grow-1 text-truncate"
                        style={{ cursor: "pointer" }}
                        onClick={() => handleSelectFile(file)}
                        title={file.name}
                      >
                        {file.name}
                        <small className="text-secondary ms-2">{formatSize(file.size)}</small>
                      </div>
                      <button
                        onClick={() => handleRemoveFile(file)}
                        className={`btn btn-sm ${active ? "btn-light" : "btn-outline-danger"}`}
                        title="Quitar"
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>

              {files.length > 0 && (
                <>
                  <p className="mt-3 text-muted">{files.length} archivo(s) seleccionado(s)</p>
                  <button
                    className="btn btn-success w-100"
                    onClick={() => handleUpload(files)}
                  >
                    <span className="me-1">⬆️</span> Subir archivos
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 👁 Vista previa */}
        <div className="col-12 col-lg-9">
          <div className="card">
            <div className="card-header">
              <strong>Vista previa</strong>
            </div>
            <div className="card-body">
              {renderPreview()}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Ingesta;
