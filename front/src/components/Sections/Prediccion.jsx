// src/components/Prediccion.jsx
import { useState } from "react";

function Prediccion() {
  const [dato, setDato] = useState("");
  const [resultado, setResultado] = useState("");

  const handlePredecir = () => {
    if (dato.trim() === "") {
      setResultado("Por favor, ingresa un dato para predecir.");
    } else {
      setResultado(`Resultado: Predicción realizada para "${dato}".`);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Predicción</h2>

      <div style={styles.card}>
        <h3>Ingresar o elegir dato a predecir</h3>
        <div style={styles.inputGroup}>
          <input
            type="text"
            placeholder="Dato a predecir..."
            value={dato}
            onChange={(e) => setDato(e.target.value)}
            style={styles.input}
          />
          <button style={styles.button} onClick={handlePredecir}>
            Predecir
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
  input: { width: "100%", padding: "8px" },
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

export default Prediccion;
