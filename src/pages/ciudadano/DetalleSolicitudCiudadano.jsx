import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { CiudadanoLayout } from "./CiudadanoLayout";
import { badgeClass, formatISO } from "../uiHelpers";
import { Toast } from "../../components/Toast";

export function DetalleSolicitudCiudadano() {
  const { id } = useParams();
  const [solicitud, setSolicitud] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [resolucion, setResolucion] = useState(null);
  const [toast, setToast] = useState(null);

  async function fetchAll() {
    try {
      const { data: mis } = await axiosClient.get("/solicitudes/mias");
      const found = (Array.isArray(mis) ? mis : []).find((x) => String(x.id) === String(id));
      setSolicitud(found || null);

      const { data: hist } = await axiosClient.get(`/solicitudes/${id}/historial`);
      setHistorial(Array.isArray(hist) ? hist : []);

      if (found?.estado === "CERTIFICADO_EMITIDO" || found?.estado === "APROBADA" || found?.estado === "RECHAZADA") {
        try {
          const { data: cert } = await axiosClient.get(`/solicitudes/${id}/certificado`);
          setResolucion(cert || null);
        } catch (_) {}
      }
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar el detalle" });
    }
  }

  useEffect(() => { fetchAll(); }, [id]);

  async function iniciarPago() {
    try {
      const { data } = await axiosClient.post("/pagos/iniciar", { solicitud_id: Number(id), monto: solicitud.monto });
      const { data: htmlContent } = await axiosClient.get(`/pagos/${data.solicitud_id}/checkout`);
      const blob = new Blob([htmlContent], { type: "text/html" });
      window.location.href = URL.createObjectURL(blob);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo iniciar el pago" });
    }
  }

  function descargarPDF() {
    if (!resolucion?.url_pdf) return;

    let url;
    if (resolucion.url_pdf.startsWith("data:")) {
      const [header, base64Data] = resolucion.url_pdf.split(",");
      const mime = header.match(/:(.*?);/)[1];
      const byteChars = atob(base64Data);
      const byteArray = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteArray[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteArray], { type: mime });
      url = URL.createObjectURL(blob);
    } else {
      url = resolucion.url_pdf;
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = `certificado-rdam-solicitud-${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (url.startsWith("blob:")) URL.revokeObjectURL(url);
  }

  const estadoFinal = ["CERTIFICADO_EMITIDO", "APROBADA", "RECHAZADA"].includes(solicitud?.estado);
  const tienePDF = !!resolucion?.url_pdf;

  return (
    <CiudadanoLayout active="detalle">
      <div className="card">
        {!solicitud ? (
          <div>
            <h1 className="page-title" style={{ marginBottom: 8 }}>Solicitud</h1>
            <p style={{ color: "var(--gray-600)" }}>No se encontró la solicitud.</p>
            <Link to="/ciudadano/solicitudes" style={{ color: "var(--secondary)" }}>← Volver</Link>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 24 }}>
              <div>
                <h1 className="page-title" style={{ marginBottom: 8 }}>Solicitud de Certificado</h1>
                <p style={{ color: "var(--gray-600)" }}>ID: <strong>{solicitud.id}</strong></p>
              </div>
              <span className={badgeClass(solicitud.estado)}>{solicitud.estado}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>CUIL</p>
                <p style={{ fontWeight: 600 }}>{solicitud.cuil}</p>
              </div>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>Email</p>
                <p style={{ fontWeight: 600 }}>{solicitud.email_ciudadano}</p>
              </div>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>Ciudad</p>
                <p style={{ fontWeight: 600 }}>{solicitud.ciudad}</p>
              </div>
            </div>

            <div style={{ marginBottom: 32, display: "flex", flexDirection: "column", gap: 16 }}>

              {solicitud.estado === "PENDIENTE_PAGO" && (
                <button className="btn btn-primary" onClick={iniciarPago}>
                  💳 Pagar
                </button>
              )}

              {estadoFinal && tienePDF && (
                <div style={{
                  background: solicitud.estado === "RECHAZADA" ? "var(--gray-100)" : "#f0fdf4",
                  border: `1px solid ${solicitud.estado === "RECHAZADA" ? "var(--gray-300)" : "#86efac"}`,
                  borderRadius: 10,
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  flexWrap: "wrap",
                }}>
                  <div>
                    <p style={{ fontWeight: 700, marginBottom: 4, color: solicitud.estado === "RECHAZADA" ? "var(--gray-700)" : "#166534" }}>
                      {solicitud.estado === "RECHAZADA" ? "📄 Resolución de rechazo disponible" : "📄 Tu certificado está listo"}
                    </p>
                    <p style={{ fontSize: 13, color: "var(--gray-600)" }}>
                      {solicitud.estado === "RECHAZADA"
                        ? "Podés descargar el documento con el motivo de la resolución."
                        : "Podés descargar tu certificado oficial en formato PDF."}
                    </p>
                    {resolucion?.observaciones && (
                      <p style={{ fontSize: 13, color: "var(--error)", marginTop: 6 }}>
                        <strong>Motivo:</strong> {resolucion.observaciones}
                      </p>
                    )}
                  </div>
                  <button className="btn btn-primary" onClick={descargarPDF} style={{ whiteSpace: "nowrap" }}>
                    ⬇ Descargar PDF
                  </button>
                </div>
              )}

              {estadoFinal && !tienePDF && (
                <div style={{
                  background: "var(--gray-100)",
                  border: "1px solid var(--gray-300)",
                  borderRadius: 10,
                  padding: "16px 24px",
                }}>
                  <p style={{ color: "var(--gray-600)", fontSize: 14 }}>
                    🕐 Tu resolución está siendo procesada. El documento estará disponible en breve.
                  </p>
                </div>
              )}

            </div>

            <h3 style={{ marginBottom: 16, color: "var(--primary)" }}>Estado de la Solicitud</h3>
            <div className="timeline">
              {historial.map((h, idx) => (
                <div className="timeline-item" key={idx}>
                  <div className={`timeline-dot ${idx === historial.length - 1 ? "active" : ""}`}></div>
                  {idx < historial.length - 1 ? <div className="timeline-line"></div> : null}
                  <div className="timeline-content">
                    <div className="timeline-title">{h.estado_nuevo || h.estado || "-"}</div>
                    <div className="timeline-date">{formatISO(h.fecha)}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </CiudadanoLayout>
  );
}