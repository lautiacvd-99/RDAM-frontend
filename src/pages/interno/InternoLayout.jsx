import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export function InternoLayout({ children, active }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  function cerrar() {
    logout();
    navigate("/interno/login");
  }

  const isAdmin = user?.rol === "ADMIN";

  return (
    <div className="app-container">
      <aside className="sidebar" style={{ background: "var(--teal-interno)" }}>
        <div className="logo">RDAM</div>
        <div className="logo-subtitle">Portal Interno</div>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link className={`nav-link ${active === "solicitudes" ? "active" : ""}`} to="/interno/solicitudes">
              <span className="nav-icon">📊</span>
              Solicitudes
            </Link>
          </li>
          {isAdmin ? (
            <li className="nav-item">
              <Link className={`nav-link ${active === "usuarios" ? "active" : ""}`} to="/interno/usuarios">
                <span className="nav-icon">👥</span>
                Usuarios
              </Link>
            </li>
          ) : null}
          <li className="nav-item" style={{ marginTop: "auto" }}>
            <button className="nav-link" onClick={cerrar} style={{ background: "transparent", border: "none", width: "100%", textAlign: "left" }}>
              <span className="nav-icon">🚪</span>
              Cerrar Sesión
            </button>
          </li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="header">
          <div className="breadcrumb">
            <span>Portal Interno</span>
            <span>/</span>
            <span>{active === "solicitudes" ? "Solicitudes" : "Usuarios"}</span>
          </div>
          <div className="user-menu">
            <span>{user?.email}</span>
            <div className="user-avatar">{(user?.rol || "E").slice(0,1)}</div>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
