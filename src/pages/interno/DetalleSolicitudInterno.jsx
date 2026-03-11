import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { InternoLayout } from "./InternoLayout";
import { badgeClass, formatISO } from "../uiHelpers";
import { Modal } from "../../components/Modal";
import { Toast } from "../../components/Toast";
import { useAuthStore } from "../../store/authStore";

export function DetalleSolicitudInterno() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const [toast, setToast] = useState(null);
  const [solicitud, setSolicitud] = useState(null);
  const [historial, setHistorial] = useState([]);

  const [openTomar, setOpenTomar] = useState(false);
  const [openResol, setOpenResol] = useState(false);
  const [openPDF, setOpenPDF] = useState(false);

  const [resultado, setResultado] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [subiendo, setSubiendo] = useState(false);

  async function fetchAll() {
    try {
      const { data } = await axiosClient.get("/operador/solicitudes");
      const found = (Array.isArray(data) ? data : []).find((x) => String(x.id) === String(id));
      setSolicitud(found || null);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar la solicitud" });
    }

    try {
      const { data: hist } = await axiosClient.get(`/operador/solicitudes/${id}/historial`);
      setHistorial(Array.isArray(hist) ? hist : []);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar el historial" });
    }
  }

  useEffect(() => { fetchAll(); }, [id]);

  async function tomar() {
    try {
      await axiosClient.patch(`/operador/solicitudes/${id}/tomar`);
      setToast({ type: "success", message: "Solicitud tomada" });
      setOpenTomar(false);
      fetchAll();
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo tomar" });
    }
  }

  async function emitir() {
    if (!resultado) {
      setToast({ type: "error", message: "Seleccioná un resultado" });
      return;
    }
    if (resultado === "RECHAZADO" && !observaciones.trim()) {
      setToast({ type: "error", message: "Las observaciones son obligatorias al rechazar" });
      return;
    }
    if (!pdfFile) {
      setToast({ type: "error", message: "Adjuntá el PDF de resolución" });
      return;
    }

    try {
      setSubiendo(true);
      const formData = new FormData();
      formData.append("resultado", resultado);
      formData.append("pdf", pdfFile);
      if (observaciones) formData.append("observaciones", observaciones);

      await axiosClient.post(`/operador/solicitudes/${id}/resolucion`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setToast({ type: "success", message: "Resolución emitida correctamente" });
      setOpenResol(false);
      setResultado("");
      setObservaciones("");
      setPdfFile(null);
      fetchAll();
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo emitir" });
    } finally {
      setSubiendo(false);
    }
  }

  function cerrarModal() {
    setOpenResol(false);
    setResultado("");
    setObservaciones("");
    setPdfFile(null);
  }

  // Estados donde hay resolución con PDF disponible
  const estadosConPDF = ["APROBADA", "RECHAZADA", "CERTIFICADO_EMITIDO"];
  const tienePDF = estadosConPDF.includes(solicitud?.estado) && solicitud?.resolucion_url_pdf;

  const puedeTomar = solicitud?.estado === "PENDIENTE_REVISION";
  const puedeEmitir = solicitud?.estado === "EN_REVISION";

  return (
    <InternoLayout active="solicitudes">
      <div className="card">
        {!solicitud ? (
          <div>
            <h1 className="page-title">Solicitud #{id}</h1>
            <p style={{ color: "var(--gray-600)" }}>No se encontró la solicitud.</p>
            <Link to="/interno/solicitudes" style={{ color: "var(--secondary)" }}>← Volver</Link>
          </div>
        ) : (
          <>
            {/* ── Encabezado ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 24 }}>
              <div>
                <h1 className="page-title" style={{ marginBottom: 8 }}>Solicitud #{solicitud.id}</h1>
                <p style={{ color: "var(--gray-600)" }}>Email: <strong>{solicitud.email_ciudadano}</strong></p>
              </div>
              <span className={badgeClass(solicitud.estado)}>{solicitud.estado}</span>
            </div>

            {/* ── Datos principales ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>CUIL</p>
                <p style={{ fontWeight: 600 }}>{solicitud.cuil}</p>
              </div>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>Ciudad</p>
                <p style={{ fontWeight: 600 }}>{solicitud.ciudad}</p>
              </div>
              <div>
                <p style={{ fontSize: 14, color: "var(--gray-600)", marginBottom: 4 }}>Fecha Creación</p>
                <p style={{ fontWeight: 600 }}>{formatISO(solicitud.fecha_creacion)}</p>
              </div>
            </div>

            {/* ── Acciones ── */}
            <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
              {puedeTomar && (
                <button className="btn btn-primary" onClick={() => setOpenTomar(true)}>
                  Tomar Solicitud
                </button>
              )}
              {puedeEmitir && (
                <button className="btn btn-primary" onClick={() => setOpenResol(true)}>
                  📄 Emitir Resolución
                </button>
              )}
              {tienePDF && (
                <button className="btn btn-outline" onClick={() => setOpenPDF(true)}>
                  🔍 Ver PDF de Resolución
                </button>
              )}
            </div>

            {/* ── Datos de la resolución (si existe) ── */}
            {tienePDF && (
              <div style={{
                background: "var(--gray-50, #f9fafb)",
                border: "1px solid var(--gray-200, #e5e7eb)",
                borderRadius: 8,
                padding: 16,
                marginBottom: 24,
              }}>
                <h3 style={{ marginBottom: 12, color: "var(--primary)", fontSize: 15 }}>
                  Datos de la Resolución
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                  <div>
                    <p style={{ fontSize: 13, color: "var(--gray-600)", marginBottom: 2 }}>Resultado</p>
                    <p style={{ fontWeight: 600 }}>{solicitud.resolucion_resultado || "-"}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: "var(--gray-600)", marginBottom: 2 }}>Fecha de Emisión</p>
                    <p style={{ fontWeight: 600 }}>{formatISO(solicitud.resolucion_fecha_emision) || "-"}</p>
                  </div>
                  {solicitud.resolucion_observaciones && (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <p style={{ fontSize: 13, color: "var(--gray-600)", marginBottom: 2 }}>Observaciones</p>
                      <p style={{ fontWeight: 500 }}>{solicitud.resolucion_observaciones}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Historial ── */}
            <h3 style={{ marginBottom: 16, color: "var(--primary)" }}>Historial de Estados</h3>
            <div className="timeline">
              {historial.length === 0 ? (
                <p style={{ color: "var(--gray-600)", fontSize: 14 }}>Sin transiciones registradas.</p>
              ) : (
                historial.map((h, idx) => (
                  <div className="timeline-item" key={idx}>
                    <div className={`timeline-dot ${idx === historial.length - 1 ? "active" : ""}`}></div>
                    {idx < historial.length - 1 ? <div className="timeline-line"></div> : null}
                    <div className="timeline-content">
                      <div className="timeline-title">{h.estado_nuevo || h.estado || "-"}</div>
                      {h.estado_anterior && (
                        <div style={{ fontSize: 12, color: "var(--gray-500)" }}>
                          Desde: {h.estado_anterior}
                        </div>
                      )}
                      {h.observacion && (
                        <div style={{ fontSize: 13, color: "var(--gray-600)", marginTop: 2 }}>
                          {h.observacion}
                        </div>
                      )}
                      <div className="timeline-date">{formatISO(h.fecha)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Modal Tomar ── */}
      <Modal
        open={openTomar}
        title="Tomar Solicitud"
        onClose={() => setOpenTomar(false)}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setOpenTomar(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={tomar}>Tomar Solicitud</button>
          </>
        }
      >
        <p>¿Deseas asignarte esta solicitud para revisarla?</p>
      </Modal>

      {/* ── Modal Emitir Resolución ── */}
      <Modal
        open={openResol}
        title="📄 Emitir Resolución"
        onClose={cerrarModal}
        actions={
          <>
            <button className="btn btn-outline" onClick={cerrarModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={emitir} disabled={subiendo}>
              {subiendo ? "Subiendo..." : "Emitir"}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Resultado *</label>
          <select className="form-input" value={resultado} onChange={(e) => setResultado(e.target.value)}>
            <option value="">Seleccionar...</option>
            <option value="APROBADO">✅ Aprobado</option>
            <option value="RECHAZADO">❌ Rechazado</option>
          </select>
        </div>

        {resultado === "RECHAZADO" && (
          <div className="form-group">
            <label className="form-label">Observaciones *</label>
            <textarea
              className="form-input"
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Motivo del rechazo..."
            />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">PDF de Resolución *</label>
          <input
            type="file"
            accept="application/pdf"
            className="form-input"
            onChange={(e) => setPdfFile(e.target.files[0] || null)}
            style={{ padding: "8px" }}
          />
          {pdfFile && (
            <p style={{ marginTop: 6, fontSize: 13, color: "var(--gray-600)" }}>
              📎 {pdfFile.name} ({(pdfFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>
      </Modal>

      {/* ── Modal Ver PDF ── */}
      <Modal
        open={openPDF}
        title="🔍 Resolución — PDF Emitido"
        onClose={() => setOpenPDF(false)}
        actions={
          <>
            <a
              href={solicitud?.resolucion_url_pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              ⬇ Descargar PDF
            </a>
            <button className="btn btn-outline" onClick={() => setOpenPDF(false)}>Cerrar</button>
          </>
        }
      >
        {solicitud?.resolucion_url_pdf ? (
          <iframe
            src={solicitud.resolucion_url_pdf}
            title="PDF Resolución"
            style={{
              width: "100%",
              height: "520px",
              border: "none",
              borderRadius: 6,
              background: "#f3f4f6",
            }}
          />
        ) : (
          <p style={{ color: "var(--gray-600)" }}>No hay PDF disponible.</p>
        )}
      </Modal>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </InternoLayout>
  );
}
