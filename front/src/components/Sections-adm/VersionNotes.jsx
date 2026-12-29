import React from "react";

export default function VersionNotes({ changes, reason, setChanges, setReason, saving, firstVersion }) {
  return (
    <div className="mb-3">
      <label className="form-label d-block">
        {firstVersion ? "¿Qué incluye esta primera versión?" : "¿Qué cambió?"}
        <textarea className="form-control mt-1" required maxLength={1000} rows={2}
          value={changes} disabled={saving} onChange={event => setChanges(event.target.value)}
          placeholder={firstVersion ? "Ej. Modelo inicial con seis variables de entrada." : "Ej. Incorporé los datos del último trimestre."} />
      </label>
      <label className="form-label d-block mb-0">
        {firstVersion ? "¿Por qué se creó?" : "¿Por qué se hizo el cambio?"}
        <textarea className="form-control mt-1" required maxLength={1000} rows={2}
          value={reason} disabled={saving} onChange={event => setReason(event.target.value)}
          placeholder="Ej. Representar mejor el comportamiento reciente." />
      </label>
    </div>
  );
}
