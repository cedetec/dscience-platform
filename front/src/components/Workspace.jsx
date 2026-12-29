import { useState } from "react";
import { ChevronDown, LogOut, Menu, UserRound } from "lucide-react";
import { clearDscienceAuth, loadDscienceAuth } from "../services/dscienceAuthBridge";

const roles = { 1: "Administración", 2: "Investigación", 3: "Usuario" };

function logout() {
  clearDscienceAuth();
  localStorage.removeItem("lastSelectedMenu");
  window.location.assign("/login");
}

export default function Workspace({ items, current, onChange, children }) {
  const [open, setOpen] = useState(false);
  const { user } = loadDscienceAuth();
  const selected = items.find(([id]) => id === current);
  return <div className="dscience-workspace">
    <button className="workspace-toggle" aria-controls="workspace-tools" aria-expanded={open}
      onClick={() => setOpen(!open)}>
      <Menu size={19}/>{selected?.[1] || "Menú"}<ChevronDown size={17}/>
    </button>
    <aside id="workspace-tools" className={open ? "workspace-sidebar expanded" : "workspace-sidebar"}>
      <div className="workspace-profile">
        <UserRound size={23}/>
        <div><strong>{user?.nombre || user?.email}</strong><small>{roles[user?.rol_id]}</small></div>
      </div>
      <nav className="workspace-nav" aria-label="Herramientas">
        {items.map(([id, title, Icon]) => (
          <button key={id} type="button" aria-current={id === current ? "page" : undefined}
            onClick={() => { onChange(id); setOpen(false); window.scrollTo(0, 0); }}>
            <Icon size={18}/>{title}
          </button>
        ))}
      </nav>
      <button className="workspace-logout" onClick={logout}><LogOut size={18}/>Cerrar sesión</button>
    </aside>
    <main className="dscience-workspace-content">{children}</main>
  </div>;
}
