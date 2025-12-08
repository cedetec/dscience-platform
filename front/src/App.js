import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

// Importar vistas
import Inicio from "./components/Main";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Pacientes from "./components/Pacientes";
import Reportes from "./components/Reportes";
import Admin from "./components/Admin-dashboard";
import Docs from "./components/Docs";

function App() {
  return (
    <Router>
      <Navbar />

      {/* Contenido dinámico */}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pacientes" element={<Pacientes />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/docs" element={<Docs />} />
      </Routes>
    </Router>
  );
}

export default App;
