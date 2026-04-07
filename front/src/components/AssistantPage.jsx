import React from "react";
import ChatWidget from "./Assistant/ChatWidget";

function AssistantPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f7fb",
        padding: "110px 24px 32px",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
        }}
      >
        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ margin: 0, fontWeight: 800 }}>Asistente Virtual</h2>
          <p style={{ marginTop: "8px", color: "#4b5563" }}>
            Consulta sobre modelos, datasets, inferencias y uso de la plataforma.
          </p>
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            boxShadow: "0 20px 50px rgba(0,0,0,.10)",
            overflow: "hidden",
            border: "1px solid rgba(0,0,0,.06)",
            minHeight: "700px",
          }}
        >
          <ChatWidget embedded />
        </div>
      </div>
    </div>
  );
}

export default AssistantPage;