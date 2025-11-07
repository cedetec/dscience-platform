// src/components/Ingesta.jsx
import React, { useState } from "react";
import Papa from "papaparse";
import { handleUpload } from "../hooks/ingesta.js";

function Ingesta() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [csvData, setCsvData] = useState(null);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...newFiles]);
    if (!selectedFile && newFiles.length > 0) setSelectedFile(newFiles[0]);
  };

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    if (file.type.includes("csv")) {
      Papa.parse(file, {
        header: true,
        complete: (result) => {
          setCsvData({
            rows: result.data,
            columns: result.meta.fields,
          });
        },
      });
    } else {
      setCsvData(null);
    }
  };

  const handleRemoveFile = (file) => {
    const updated = files.filter((f) => f !== file);
    setFiles(updated);
    if (selectedFile === file) setSelectedFile(updated[0] || null);
  };

  const renderPreview = () => {
    if (!selectedFile)
      return <p>Selecciona un archivo para ver la vista previa.</p>;

    // 🖼 Imágenes
    if (selectedFile.type.startsWith("image/")) {
      return (
        <img
          src={URL.createObjectURL(selectedFile)}
          alt="preview"
          className="img-fluid rounded shadow"
        />
      );

      // 📄 PDF
    } else if (selectedFile.type === "application/pdf") {
      return (
        <iframe
          src={URL.createObjectURL(selectedFile)}
          title="PDF Preview"
          width="100%"
          height="600px"
          className="border rounded"
        />
      );

      // 📊 CSV
    } else if (selectedFile.type.includes("csv") && csvData) {
      return (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{selectedFile.name}</h5>
            <small className="text-muted">
              {csvData.rows.length} filas · {csvData.columns.length} columnas ·{" "}
              {(selectedFile.size / 1024).toFixed(1)} KB
            </small>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered table-sm">
              <thead>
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
        </>
      );

      // 📝 TXT
    } else if (selectedFile.type.includes("text")) {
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

      // 🚫 Otros tipos
    } else {
      return <p>No se puede previsualizar este tipo de archivo.</p>;
    }
  };

  return (
    <main className="container-fluid mt-4">
      <div className="row">
        {/* 📁 Sidebar */}
        <div
          className="col-3 border-end"
          style={{ maxHeight: "80vh", overflowY: "auto" }}
        >
          <h5 className="mb-3">📂 Data Explorer</h5>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="form-control mb-3"
          />
          <ul className="list-group">
            {files.map((file, idx) => (
              <li
                key={idx}
                className={`list-group-item d-flex justify-content-between align-items-center ${
                  file === selectedFile ? "active text-white bg-dark" : ""
                }`}
              >
                <span
                  onClick={() => handleSelectFile(file)}
                  style={{ cursor: "pointer" }}
                >
                  {file.name}
                </span>
                <button
                  onClick={() => handleRemoveFile(file)}
                  className="btn btn-sm btn-outline-danger"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          {files.length > 0 && (
            <>
              <p className="mt-3 text-muted">{files.length} archivo(s) cargado(s)</p>
              <button
                className="btn btn-success w-100 mt-3"
                onClick={() => handleUpload(files)}
              >
                Subir archivos
              </button>
            </>
          )}
        </div>

        {/* 👁 Preview Panel */}
        <div className="col-9">
          <h4 className="mb-3">Vista previa</h4>
          <div className="border rounded p-3 bg-light">{renderPreview()}</div>
        </div>
      </div>
    </main>
  );
}

export default Ingesta;