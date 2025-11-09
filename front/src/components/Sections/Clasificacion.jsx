// src/components/Clasificacion.jsx
import { useState } from "react";

function Clasificacion() {
  const [datos, setDatos] = useState("");
  const [resultado, setResultado] = useState("");

  const handleClasificar = () => {
    // Simulación del proceso de clasificación
    if (datos.trim() === "") {
      setResultado("Por favor, ingresa los datos antes de clasificar.");
    } else {
      setResultado(`Resultado: Clasificación generada para "${datos}".`);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Clasificación</h2>

      <div style={styles.card}>
        <h3>Elección de Clasificador</h3>
        <div style={styles.inputGroup}>
          <textarea
            style={styles.textarea}
            placeholder="Ingresar datos..."
            value={datos}
            onChange={(e) => setDatos(e.target.value)}
          />
          <button style={styles.button} onClick={handleClasificar}>
            Clasificar
          </button>
        </div>

        <div style={styles.resultBox}>
          <strong>Resultados:</strong>
          <p>{resultado}</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: "2rem", textAlign: "center" },
  card: {
    border: "1px solid #ccc",
    borderRadius: "8px",
    padding: "1rem",
    maxWidth: "500px",
    margin: "0 auto",
  },
  inputGroup: { margin: "1rem 0" },
  textarea: { width: "100%", height: "80px", padding: "8px" },
  button: {
    marginTop: "0.5rem",
    padding: "8px 16px",
    border: "1px solid #333",
    borderRadius: "5px",
    cursor: "pointer",
  },
  resultBox: {
    marginTop: "1rem",
    borderTop: "1px solid #aaa",
    paddingTop: "0.5rem",
  },
};

export default Clasificacion;
