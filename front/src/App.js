import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

// Importar vistas
import Inicio from "./components/Main";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Admin from "./components/Admin-dashboard";
import Docs from "./components/Docs";
import ProtectedRoute from "./components/ProtectedRoute";
import NoAutorizado from "./components/NoAutorizado";

function App() {
  return (
    <Router>
      <Navbar />

      {/* Contenido dinámico */}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute> <Dashboard /> </ProtectedRoute> } />
        <Route path="/admin" element={<ProtectedRoute> <Admin /> </ProtectedRoute>} />
        <Route path="/docs" element={<Docs />} />

        <Route path="/no-autorizado" element={<NoAutorizado/>}/>
        <Route path="*" element={<h1>Ruta no encontrada</h1>}/>
      </Routes>
    </Router>
  );
}

export default App;
