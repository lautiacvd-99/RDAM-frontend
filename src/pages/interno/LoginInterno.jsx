import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { useAuthStore } from "../../store/authStore";
import { Toast } from "../../components/Toast";

export function LoginInterno() {
  const [email, setEmail] = useState("admin@rdam.gob.ar");
  const [password, setPassword] = useState("admin123");
  const [toast, setToast] = useState(null);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      const { data } = await axiosClient.post("/admin/auth/login", { email, password });
      setAuth(data.token, { tipo: "interno", email, rol: data.rol });
      navigate("/interno/solicitudes");
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo iniciar sesión" });
    }
  }

  return (
    <div className="view active">
      <div className="landing">
        <div className="landing-content">
          <div className="landing-logo">RDAM</div>
          <div className="landing-title">Portal Interno</div>

          <div className="landing-card">
            <h2>Iniciar Sesión</h2>
            <p className="mb-4" style={{ color: "var(--gray-600)" }}>Acceso solo para empleados</p>

            <form onSubmit={onSubmit}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Contraseña</label>
                <input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Ingresar</button>
            </form>

            <div className="mt-4 text-center">
              <Link to="/" style={{ color: "var(--secondary)", fontSize: 14 }}>← Portal Ciudadano</Link>
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </div>
  );
}
