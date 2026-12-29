import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import TrainingResults from "./TrainingResults";

test("muestra la matriz por clase y conserva el JSON cerrado", () => {
  render(<TrainingResults run={{ algoritmo: "classification", hyper: { algorithm: "lr" },
    metrics: { accuracy: 0.85, confusion_matrix: { labels: ["A", "B"], matrix: [[8,2],[1,9]] } } }} />);
  screen.getByText("85%");
  screen.getByText("Regresión logística");
  screen.getByText("17 de 20 aciertos");
  expect(screen.getByRole("cell", { name: "2" }).className).toBe("miss");
  expect(screen.getByText(/"accuracy": 0.85/)).not.toBeVisible();
  fireEvent.click(screen.getByText("Datos técnicos (JSON)"));
  expect(screen.getByText(/"accuracy": 0.85/)).toBeVisible();
});

test("respeta ceros, R² negativo y la regresión lineal", () => {
  render(<TrainingResults run={{ algoritmo: "prediction", hyper: { algorithm: "lr" },
    metrics: { mae: 0, r2_score: -0.4 } }} />);
  screen.getByText("Regresión lineal");
  screen.getByText("0");
  screen.getByText("-0,4");
});

test("admite DBSCAN sin silueta y con ruido", () => {
  render(<TrainingResults run={{ metrics: { algorithm: "dbscan", n_clusters: 0, noise_ratio: 1 } }} />);
  screen.getByText("DBSCAN");
  screen.getByText("100%");
  expect(screen.queryByText("Silueta")).toBeNull();
});

test("distingue estados y evita dibujar matrices incompletas", () => {
  const { rerender } = render(<TrainingResults run={{ status: "RUNNING" }} />);
  screen.getByText(/Guardado en curso/);
  rerender(<TrainingResults run={{ status: "FAILED", metrics: null }} />);
  screen.getByText(/guardado falló/);
  rerender(<TrainingResults run={{ metrics: { confusion_matrix: { labels: [0], matrix: [] } } }} />);
  screen.getByText(/Matriz incompleta/);
});

test("la matriz calcula porcentajes por clase y permite inspeccionar errores", () => {
  render(<TrainingResults run={{algoritmo:"classification",metrics:{
    accuracy:.75, confusion_matrix:{labels:["A","B"],matrix:[[3,1],[2,6]]}
  }}}/>);
  fireEvent.click(screen.getByText("% por fila"));
  const cell = screen.getByRole("button",{name:"A como B: 1"});
  expect(cell).toHaveTextContent("25%");
  fireEvent.click(cell);
  screen.getByText(/Casos de «A» clasificados como «B»/);
});

test("datos históricos parciales no generan puntos ni métricas inventadas", () => {
  render(<TrainingResults run={{algoritmo:"prediction", metrics:{
    r2_score:-1, scatter_data:[{real:4,pred:null}]
  }}}/>);
  screen.getByText("-1");
  screen.getByText(/no incluye los datos necesarios/);
  expect(screen.queryByText("Diagnóstico de errores")).toBeNull();
});
