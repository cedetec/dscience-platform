import { useRef } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ChatWidget from "./components/Assistant/ChatWidget";
import Inicio from "./components/Main";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Admin from "./components/Admin-dashboard";
import Docs from "./components/Docs";
import ProtectedRoute from "./components/ProtectedRoute";
import ProtectedAdm from "./components/ProtectedRouteAdm";
import NoAutorizado from "./components/NoAutorizado";

function App() {
  const assistant = useRef(null);
  const onAssistant = () => assistant.current?.toggleOpen();
  return (
    <Router>
      <Navbar onAssistant={onAssistant} />

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedAdm>
              <Admin />
            </ProtectedAdm>
          }
        />
        <Route path="/docs" element={<Docs />} />
        <Route path="/unauthorized" element={<NoAutorizado />} />
        <Route path="*" element={<main className="text-center p-5"><h1>Página no encontrada</h1><a href="/">Volver al inicio</a></main>} />
      </Routes>

      <ChatWidget ref={assistant} />
    </Router>
  );
}

export default App;