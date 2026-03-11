import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { useAuthStore } from "../../store/authStore";
import { Toast } from "../../components/Toast";

export function ValidarOTP() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const email = useMemo(() => sessionStorage.getItem("rdam_email") || "", []);
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [toast, setToast] = useState(null);

  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => { refs[0].current?.focus(); }, []);

  function setDigit(i, val) {
    const v = (val || "").replace(/\D/g, "").slice(0, 1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    if (v && i < 3) refs[i + 1].current?.focus();
  }

  async function validar() {
    const codigo = digits.join("");
    if (codigo.length !== 4) {
      setToast({ type: "error", message: "Ingresa los 4 dígitos" });
      return;
    }
    try {
      const { data } = await axiosClient.post("/auth/otp/verificar", { email, codigo });
      setAuth(data.token, { tipo: "ciudadano", email });
      setToast({ type: "success", message: "Acceso concedido" });
      navigate("/ciudadano/solicitudes");
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo validar" });
    }
  }

  return (
    <div className="view active">
      <div className="landing">
        <div className="landing-content">
          <div className="landing-logo">RDAM</div>

          <div className="landing-card">
            <h2>Ingresa el código</h2>
            <p className="mb-4" style={{ color: "var(--gray-600)" }}>
              Enviamos un código de 4 dígitos a<br />
              <strong>{email}</strong>
            </p>

            <div className="otp-inputs">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={refs[i]}
                  type="text"
                  className="otp-input"
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digits[i] && i > 0) refs[i - 1].current?.focus();
                  }}
                />
              ))}
            </div>

            <p style={{ fontSize: 14, color: "var(--gray-500)", textAlign: "center", marginBottom: 24 }}>
              El código expira en 15 minutos
            </p>

            <button onClick={validar} className="btn btn-primary" style={{ width: "100%" }}>
              Validar
            </button>

            <div className="mt-4 text-center">
              <Link to="/" style={{ color: "var(--secondary)", fontSize: 14 }}>
                ← Volver
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </div>
  );
}
