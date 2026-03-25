import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { Modal } from "../../components/Modal";
import { Toast } from "../../components/Toast";
import { CiudadanoLayout } from "./CiudadanoLayout";
import { badgeClass, formatISO } from "../uiHelpers";
import { useAuthStore } from "../../store/authStore";

const CIUDADES = [
  { value: "SANTA_FE", label: "Santa Fe - Comprende SF, San Jorge, Esperanza, San Justo" },
  { value: "ROSARIO", label: "Rosario - Sur provincial y alrededores" },
  { value: "VENADO_TUERTO", label: "Venado Tuerto - Extremo sur" },
  { value: "RECONQUISTA", label: "Reconquista - Norte provincial" },
  { value: "RAFAELA", label: "Rafaela - Rafaela y zonas aledañas" },
];

export function MisSolicitudes() {
  const navigate = useNavigate();
  const email = useAuthStore((s) => s.user?.email);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState(null);
  const [openNueva, setOpenNueva] = useState(false);
  const [cuil, setCuil] = useState("");
  const [ciudad, setCiudad] = useState("");

  async function fetchData() {
    setLoading(true);
    try {
      const { data } = await axiosClient.get("/solicitudes/mias");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar solicitudes" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  async function crearSolicitud() {
    try {
      const { data } = await axiosClient.post("/solicitudes", { cuil, ciudad });
      setToast({ type: "success", message: "Solicitud creada" });
      setOpenNueva(false);
      setCuil(""); setCiudad("");
      await fetchData();
      navigate(`/ciudadano/solicitudes/${data.id}`);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo crear" });
    }
  }

  return (
    <CiudadanoLayout active="solicitudes">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Mis Solicitudes</h1>
        <button className="btn btn-primary" onClick={() => setOpenNueva(true)}>➕ Nueva Solicitud</button>
      </div>

      {loading ? (
        <div className="card">Cargando...</div>
      ) : items.length === 0 ? (
        <div className="card">No tenés solicitudes todavía.</div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>CUIL</th>
                  <th>Email</th>
                  <th>Ciudad</th>
                  <th>Estado</th>
                  <th>Fecha Creación</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id} onClick={() => navigate(`/ciudadano/solicitudes/${s.id}`)}>
                    <td>{s.id}</td>
                    <td>{s.cuil}</td>
                    <td>{s.email_ciudadano}</td>
                    <td>{s.ciudad}</td>
                    <td><span className={badgeClass(s.estado)}>{s.estado}</span></td>
                    <td>{formatISO(s.fecha_creacion)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={openNueva}
        title="Nueva Solicitud"
        onClose={() => setOpenNueva(false)}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setOpenNueva(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={crearSolicitud}>Crear Solicitud</button>
          </>
        }
      >
        <p style={{ color: "var(--gray-600)", marginBottom: 24 }}>
          Completa los datos para solicitar tu certificado
        </p>

        <div className="form-group">
          <label className="form-label">CUIL</label>
          <input className="form-input" value={cuil} onChange={(e) => setCuil(e.target.value)} placeholder="20-12345678-9" />
          <small style={{ color: "var(--gray-500)", fontSize: 13, marginTop: 4, display: "block" }}>
            Ingresá el CUIL con o sin guiones. Ej: 20-12345678-9
          </small>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" value={email || ""} readOnly />
        </div>

        <div className="form-group">
          <label className="form-label">Seleccioná la ciudad más cercana a tu domicilio *</label>
          <select className="form-input" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
            <option value="">-- Seleccioná una opción --</option>
            {CIUDADES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <small style={{ color: "var(--gray-500)", fontSize: 13, marginTop: 4, display: "block" }}>
            Esta información determina la sede que procesará tu solicitud.
          </small>
        </div>
      </Modal>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </CiudadanoLayout>
  );
}
