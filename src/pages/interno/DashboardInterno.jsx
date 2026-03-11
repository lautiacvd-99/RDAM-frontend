import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { axiosClient } from "../../api/axiosClient";
import { InternoLayout } from "./InternoLayout";
import { badgeClass, formatISO } from "../uiHelpers";
import { Toast } from "../../components/Toast";

const CIUDADES = ["", "SANTA_FE", "ROSARIO", "VENADO_TUERTO", "RECONQUISTA", "RAFAELA"];
const ESTADOS = ["", "PENDIENTE_PAGO", "PAGADA", "PENDIENTE_REVISION", "EN_REVISION", "APROBADA", "RECHAZADA"];

export function DashboardInterno() {
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);

  const [estado, setEstado] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [cuil, setCuil] = useState("");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    setLoading(true);
    try {
      const params = {};
      if (estado) params.estado = estado;
      if (ciudad) params.ciudad = ciudad;
      const { data } = await axiosClient.get("/operador/solicitudes", { params });
      let rows = Array.isArray(data) ? data : [];
      if (cuil) rows = rows.filter(r => (r.cuil || "").includes(cuil.replace(/\s/g, "")));
      setItems(rows);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar solicitudes" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, [estado, ciudad]);

  return (
    <InternoLayout active="solicitudes">
      <h1 className="page-title">Gestión de Solicitudes</h1>

      <div className="card">
        <div className="filters">
          <div className="filter-group">
            <label className="form-label">Estado</label>
            <select className="form-input" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos</option>
              {ESTADOS.filter(x => x).map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label className="form-label">CUIL</label>
            <input className="form-input" value={cuil} onChange={(e) => setCuil(e.target.value)} placeholder="20-12345678-9" />
          </div>
          <div className="filter-group">
            <label className="form-label">Ciudad</label>
            <select className="form-input" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
              <option value="">Todas</option>
              {CIUDADES.filter(x=>x).map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label className="form-label">&nbsp;</label>
            <button className="btn btn-outline" onClick={() => { setEstado(""); setCiudad(""); setCuil(""); fetchData(); }}>
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div>Cargando...</div>
        ) : (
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
                  <th>Operador</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id} onClick={() => navigate(`/interno/solicitudes/${s.id}`)}>
                    <td>{s.id}</td>
                    <td>{s.cuil}</td>
                    <td>{s.email_ciudadano}</td>
                    <td>{s.ciudad}</td>
                    <td><span className={badgeClass(s.estado)}>{s.estado}</span></td>
                    <td>{formatISO(s.fecha_creacion)}</td>
                    <td>{s.operador_asignado || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </InternoLayout>
  );
}