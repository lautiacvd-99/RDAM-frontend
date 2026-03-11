import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export function CiudadanoLayout({ children, active }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  function salir() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">RDAM</div>
        <div className="logo-subtitle">Portal Ciudadano</div>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link className={`nav-link ${active === "solicitudes" ? "active" : ""}`} to="/ciudadano/solicitudes">
              <span className="nav-icon">📄</span>
              Mis Solicitudes
            </Link>
          </li>
          <li className="nav-item" style={{ marginTop: "auto" }}>
            <button className="nav-link" onClick={salir} style={{ background: "transparent", border: "none", width: "100%", textAlign: "left" }}>
              <span className="nav-icon">🚪</span>
              Salir
            </button>
          </li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="header">
          <div className="breadcrumb">
            <span>Portal Ciudadano</span>
            <span>/</span>
            <span>{active === "solicitudes" ? "Mis Solicitudes" : "Detalle"}</span>
          </div>
          <div className="user-menu">
            <span>{user?.email}</span>
            <div className="user-avatar">C</div>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
