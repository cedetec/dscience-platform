import { fireEvent, render, screen } from "@testing-library/react";
import { getComparableVersions, getTrainingRun } from "../../services/ModelosService";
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
  getTrainingRun.mockImplementation(async id => rows.find(row => row.run_id === id));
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
  await screen.findAllByText(/Esta versión no incluye/);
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

test("recupera solo el detalle de A y B, conserva la matriz al intercambiar y carga una tercera versión", async () => {
  getTrainingRun.mockClear();
  const rows = [3,2,1].map(id => makeRun(id, { accuracy: .8 }));
  openComparison(rows);
  getTrainingRun.mockImplementation(async id => ({...rows.find(r => r.run_id === id),
    metrics: { accuracy:.8, confusion_matrix:{labels:["A","B"],matrix:[[id,0],[0,1]]} }}));
  await screen.findByText(/4 de 4 aciertos/);
  screen.getByText(/3 de 3 aciertos/);
  expect(getTrainingRun).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByLabelText("Intercambiar versiones"));
  expect(getTrainingRun).toHaveBeenCalledTimes(2);
  fireEvent.change(screen.getByRole("combobox", {name:/Referencia/}), {target:{value:"2"}});
  await screen.findByText(/2 de 2 aciertos/);
  expect(screen.queryByText(/4 de 4 aciertos/)).toBeNull();
  expect(getTrainingRun).toHaveBeenCalledTimes(3);
});

test("conserva la tabla y evita mostrar datos de otra versión al fallar el detalle", async () => {
  openComparison([makeRun(2, {accuracy:.8}), makeRun(1,{accuracy:.7})]);
  getTrainingRun.mockResolvedValueOnce(makeRun(3,{accuracy:.5}));
  await screen.findByText(/No se pudo cargar el gráfico/);
  screen.getByText("+10 pp");
  expect(screen.queryByText("50%")).toBeNull();
});
