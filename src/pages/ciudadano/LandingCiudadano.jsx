import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { Toast } from "../../components/Toast";

export function LandingCiudadano() {
  const [email, setEmail] = useState("");
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await axiosClient.post("/auth/otp/solicitar", { email });
      sessionStorage.setItem("rdam_email", email);
      setToast({ type: "success", message: "Código enviado a tu email" });
      navigate("/otp");
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo enviar el código" });
    }
  }

  return (
    <div className="view active">
      <div className="landing">
        <div className="landing-content">
          <div className="landing-logo">RDAM</div>
          <div className="landing-title">Certificados Digitales</div>

          <div className="landing-card">
            <h2>Solicitar Certificado</h2>
            <p className="mb-4" style={{ color: "var(--gray-600)" }}>Ingresa tu email para comenzar</p>

            <form onSubmit={onSubmit}>
              <div className="form-group">
                <input
                  type="email"
                  className="form-input"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                Continuar
              </button>
            </form>

            <div className="mt-4 text-center">
              <Link to="/interno/login" style={{ color: "var(--secondary)", fontSize: 14 }}>
                Acceso para empleados →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </div>
  );
}
