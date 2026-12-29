import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function SaveModelDialog({ saving, onDismiss, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector("input.form-control,select")?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="save-model-dialog" aria-labelledby="save-model-title"
      onCancel={event => { event.preventDefault(); if (!saving) onDismiss(); }}>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="h5 fw-bold mb-0" id="save-model-title">Guardar modelo</h2>
        <button type="button" className="btn btn-light btn-sm" aria-label="Cerrar guardado"
          disabled={saving} onClick={onDismiss}><X size={18}/></button>
      </div>
      {children}
    </dialog>
  );
}
