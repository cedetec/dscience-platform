import { fireEvent, render, screen } from "@testing-library/react";
import { getComparableVersions } from "../../services/ModelosService";
import VersionComparison from "./VersionComparison";

jest.mock("../../services/ModelosService");

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

const makeRun = (id, metrics, props = {}) => ({
  run_id: id, version_id: id, version: "v" + id, nombre_modelo: "Prueba",
  algoritmo: "classification", dataset_path: "datos1",
  hyperparams: { targetColumn: "clase", testSize: 0.2, algorithm: "rf" },
  metrics, ...props,
});

function openComparison(rows) {
  getComparableVersions.mockResolvedValueOnce(rows);
  render(<VersionComparison run={rows[0]} />);
  fireEvent.click(screen.getByText("Comparar versiones"));
}

test("compara porcentajes en puntos porcentuales e invierte la referencia", async () => {
  openComparison([makeRun(2, { accuracy: 0.85 }), makeRun(1, { accuracy: 0.8 })]);
  expect(await screen.findByText("+5 pp")).toBeVisible();
  screen.getByText("Mejora");
  fireEvent.click(screen.getByLabelText("Intercambiar versiones"));
  screen.getByText("−5 pp");
  screen.getByText("Empeora");
  fireEvent.click(screen.getByLabelText("Cerrar comparación"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("un error menor mejora y los datos diferentes anulan la valoración", async () => {
  openComparison([
    makeRun(3, { mae: 0, mse: 0 }, { algoritmo: "prediction" }),
    makeRun(2, { mae: 2 }, { algoritmo: "prediction" }),
    makeRun(1, { mae: 1 }, { algoritmo: "prediction", dataset_path: "otros" }),
  ]);
  await screen.findByText("−2");
  expect(screen.getAllByText("Mejora")).toHaveLength(1);
  fireEvent.change(screen.getByRole("combobox", { name: /Referencia/ }), { target: { value: "2" } });
  screen.getByRole("alert");
  expect(screen.queryByText("Mejora")).toBeNull();
});

test("clustering distingue separación, cantidad de grupos y duración", async () => {
  const props = { algoritmo: "clustering", hyperparams: { algorithm: "kmeans" } };
  openComparison([
    makeRun(2, { n_clusters: 4, davies_bouldin: 0.5 }, { ...props, duration_sec: "0.12" }),
    makeRun(1, { n_clusters: 3, davies_bouldin: 0.7 }, { ...props, duration_sec: "0.09" }),
  ]);
  await screen.findByText("−0,2");
  screen.getByText("+0,03 s");
  expect(screen.getAllByText("Mejora")).toHaveLength(1);
  expect(screen.getAllByText("Empeora")).toHaveLength(1);
});

test("una sola versión ofrece instrucciones para guardar otra", async () => {
  openComparison([makeRun(1, {})]);
  await screen.findByText(/Solo hay una versión/);
  expect(screen.queryByRole("table")).toBeNull();
});
