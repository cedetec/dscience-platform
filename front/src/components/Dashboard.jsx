import { useState } from "react";
import { Boxes, BrainCircuit, History, LayoutGrid, Tags } from "lucide-react";
import Workspace from "./Workspace";
import MyModels from "./Sections/MyModels";
import HistorialInferencias from "./Sections/Inference/HistorialInferencias";

const items = [
  ["all", "Todos los modelos", LayoutGrid],
  ["prediction", "Predicción numérica", BrainCircuit],
  ["classification", "Clasificación", Tags],
  ["clustering", "Clustering", Boxes],
  ["history", "Historial de uso", History],
];

export default function Dashboard() {
  const [current, setCurrent] = useState("all");
  return <Workspace items={items} current={current} onChange={setCurrent}>
    {current === "history" ? <HistorialInferencias /> : <MyModels initialFilter={current} />}
  </Workspace>;
}
