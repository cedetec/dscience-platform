import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { Link, NavLink } from "react-router-dom";
import { Moon, Sparkles, Sun } from "lucide-react";
import { hasDscienceSession, loadDscienceAuth, subscribeDscienceSession } from "../services/dscienceAuthBridge";
import "./Style.css";
import "./Workspace.css";

export default function Navbar({ onAssistant }) {
  const authenticated = useSyncExternalStore(subscribeDscienceSession, hasDscienceSession);
  const { user } = loadDscienceAuth();
  const [dark, setDark] = useState(() => localStorage.getItem("dscience-theme") === "dark");
  useLayoutEffect(() => {
    const theme = dark ? "dark" : "light";
    document.documentElement.dataset.bsTheme = theme;
    localStorage.setItem("dscience-theme", theme);
  }, [dark]);
  const label = dark ? "Activar modo claro" : "Activar modo oscuro";
  return <header className="dscience-topbar">
    <Link className="brand-link" to="/">
      <img className="dscience-brand-mark" src="/dscience-mark.svg" alt="" />D-Science
    </Link>
    <nav aria-label="Navegación principal">
      {authenticated && <NavLink to="/dashboard">Inferencia</NavLink>}
      {authenticated && String(user?.rol_id) !== "3" && <NavLink to="/admin">Administración</NavLink>}
      <NavLink to="/docs">Documentación</NavLink>
      {!authenticated && <NavLink to="/login">Iniciar sesión</NavLink>}
    </nav>
    <div className="dscience-institutions">
      <a href="https://cedetec.cl/"><img src="/cedetec.png" alt="CEDETEC" /></a>
      <a href="https://www.usach.cl/usach/"><img src="/usach.png" alt="USACH" /></a>
    </div>
    <button className="tool" title={label} aria-label={label} onClick={() => setDark(!dark)}>
      {dark ? <Sun size={19}/> : <Moon size={19}/>}
    </button>
    <button className="tool" onClick={onAssistant} aria-label="Asistente"><Sparkles size={18}/><span>Asistente</span></button>
  </header>;
}
