import React from "react";

export default function ExistingModelSelect({ versions, selectedId, onSelect }) {
  const models = new Map();
  versions.forEach(version => {
    if (version.modelo_id != null && !models.has(version.modelo_id)) models.set(version.modelo_id, version);
  });
  return (
    <select className="form-select mb-3" aria-label="Modelo existente" value={selectedId}
      onChange={event => onSelect(event.target.value)}>
      <option value="">Selecciona un modelo…</option>
      {[...models.values()].map(model => <option key={model.modelo_id} value={model.modelo_id}>
        {model.nombre_modelo} · {model.version}
      </option>)}
    </select>
  );
}
