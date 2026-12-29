import React from "react";

export default function InferenceNote({ note, onChange, disabled }) {
  return (
    <label className="d-block form-label small mt-3 mb-0">
      Nota de la inferencia <span className="text-muted">(opcional)</span>
      <textarea className="form-control mt-1" rows={2} maxLength={1000}
        value={note} disabled={disabled} onChange={event => onChange(event.target.value)}
        placeholder="Ej. Datos de diciembre para el informe mensual." />
    </label>
  );
}
