import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

// Importar vistas
import Inicio from "./components/Main";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Establecimientos from "./components/Establecimientos";
import Pacientes from "./components/Pacientes";
import Honas from "./components/Honas";
import PrediccionEstancia from "./components/PrediccionEstancia";
import PrediccionUrgencias from "./components/PrediccionUrgencias";
import Clustering from "./components/Clustering";
import Ingesta from "./components/Ingesta";
import Reportes from "./components/Reportes";
import Admin from "./components/Admin";

function App() {
  return (
    <Router>
      {/* Navbar global */}
      <Navbar />

      {/* Contenido dinámico */}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/establecimientos" element={<Establecimientos />} />
        <Route path="/pacientes" element={<Pacientes />} />
        <Route path="/honas" element={<Honas />} />
        <Route path="/prediccion-estancia" element={<PrediccionEstancia />} />
        <Route path="/prediccion-urgencias" element={<PrediccionUrgencias />} />
        <Route path="/clustering" element={<Clustering />} />
        <Route path="/ingesta" element={<Ingesta />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;
