import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

// Importar vistas
import Inicio from "./components/Main";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Pacientes from "./components/Pacientes";
import Prediccion from "./components/Sections/Prediccion";
import Clustering from "./components/Sections/Clustering";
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
        <Route path="/pacientes" element={<Pacientes />} />
        <Route path="/prediccion" element={<Prediccion />} />
        <Route path="/clustering" element={<Clustering />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;
