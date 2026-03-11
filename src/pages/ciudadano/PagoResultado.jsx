import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { CiudadanoLayout } from "./CiudadanoLayout";

export function PagoResultado() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const status = searchParams.get("status");
  const solicitudId = searchParams.get("solicitud");
  const [estadoSolicitud, setEstadoSolicitud] = useState(null);
  const [intentos, setIntentos] = useState(0);

  const exito = status === "success";

  // Polling para verificar que el webhook actualizó el estado
  useEffect(() => {
    if (!exito || !solicitudId) return;

    const interval = setInterval(async () => {
      try {
        const { data: mis } = await axiosClient.get("/solicitudes/mias");
        const sol = (Array.isArray(mis) ? mis : []).find(
          (x) => String(x.id) === String(solicitudId)
        );
        if (sol) {
          setEstadoSolicitud(sol.estado);
          if (sol.estado === "PENDIENTE_REVISION" || sol.estado !== "PENDIENTE_PAGO") {
            clearInterval(interval);
          }
        }
      } catch (_) {}
      setIntentos((n) => n + 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [exito, solicitudId]);

  return (
    <CiudadanoLayout active="solicitudes">
      <div className="card" style={{ maxWidth: 520, margin: "60px auto", textAlign: "center", padding: 48 }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>
          {exito ? "✅" : "❌"}
        </div>

        <h1 className="page-title" style={{ marginBottom: 8 }}>
          {exito ? "¡Pago realizado!" : "Pago rechazado"}
        </h1>

        <p style={{ color: "var(--gray-600)", marginBottom: 32 }}>
          {exito
            ? "Tu pago fue procesado correctamente. Tu trámite pasará a revisión en instantes."
            : "No se pudo procesar el pago. Podés intentarlo nuevamente desde el detalle de tu solicitud."}
        </p>

        {exito && solicitudId && (
          <div
            style={{
              background: "var(--gray-100)",
              borderRadius: 8,
              padding: "16px 24px",
              marginBottom: 32,
              textAlign: "left",
            }}
          >
            <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>
              Solicitud <strong>#{solicitudId}</strong>
            </p>
            <p style={{ fontSize: 14, color: "var(--gray-600)" }}>
              Estado:{" "}
              <strong style={{ color: "var(--primary)" }}>
                {estadoSolicitud
                  ? estadoSolicitud
                  : intentos < 5
                  ? "Actualizando..."
                  : "PENDIENTE_REVISION"}
              </strong>
            </p>
          </div>
        )}

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          {solicitudId && (
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/ciudadano/solicitudes/${solicitudId}`)}
            >
              Ver detalle de la solicitud
            </button>
          )}
          <button
            className="btn"
            style={{ background: "var(--gray-200)", color: "var(--gray-700)" }}
            onClick={() => navigate("/ciudadano/solicitudes")}
          >
            Mis solicitudes
          </button>
        </div>
      </div>
    </CiudadanoLayout>
  );
}
