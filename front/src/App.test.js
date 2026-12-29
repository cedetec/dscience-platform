import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import { getTrainingRun, getTrainingRuns } from "./services/ModelosService";

// Jest de react-scripts no resuelve el mapa de exportaciones de React Router 7.
jest.mock("react-router-dom", () => {
  global.TextEncoder = require("util").TextEncoder;
  return jest.requireActual("react-router");
}, { virtual: true });

jest.mock("./services/ModelosService");
jest.mock("./components/Assistant/ChatWidget", () => () => null);

afterEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});

test("la portada ofrece el acceso a D-Science", () => {
  render(<App />);
  expect(screen.getAllByRole("link", { name: /iniciar sesión/i })[0]).toHaveAttribute("href", "/login");
});

test("un investigador puede consultar un resultado desde el historial", async () => {
  const run = { run_id: 1, nombre_modelo: "Ventas", algoritmo: "prediction", status: "SUCCESS" };
  getTrainingRuns.mockResolvedValue([run]);
  getTrainingRun.mockResolvedValue({ ...run, metrics: '{"mae":2.5}' });
  localStorage.setItem("user", JSON.stringify({ nombre: "Ana", rol_id: 2 }));
  localStorage.setItem("token", "test-session");
  localStorage.setItem("lastSelectedMenu", "history");
  window.history.replaceState({}, "", "/admin");
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Ver" }));
  expect(await screen.findByText("2,5")).toBeVisible();
  expect(screen.getByText(/"mae": 2.5/)).not.toBeVisible();
});
