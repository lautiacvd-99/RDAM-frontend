import { useEffect, useState } from "react";
import { axiosClient } from "../../api/axiosClient";
import { InternoLayout } from "./InternoLayout";
import { Modal } from "../../components/Modal";
import { Toast } from "../../components/Toast";
import { useAuthStore } from "../../store/authStore";

export function GestionUsuarios() {
  const user = useAuthStore((s) => s.user);
  const [toast, setToast] = useState(null);
  const [items, setItems] = useState([]);

  // — Crear usuario
  const [openNuevo, setOpenNuevo] = useState(false);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("");

  // — Reset password
  const [openReset, setOpenReset] = useState(false);
  const [resetUserId, setResetUserId] = useState(null);
  const [resetUserNombre, setResetUserNombre] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  async function fetchData() {
    try {
      const { data } = await axiosClient.get("/admin/usuarios");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo cargar usuarios" });
    }
  }

  useEffect(() => { fetchData(); }, []);

  async function crear() {
    try {
      await axiosClient.post("/admin/usuarios", { nombre, email, password, rol });
      setToast({ type: "success", message: "Usuario creado" });
      setOpenNuevo(false);
      setNombre(""); setEmail(""); setPassword(""); setRol("");
      fetchData();
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo crear" });
    }
  }

  async function desactivar(id) {
    try {
      await axiosClient.patch(`/admin/usuarios/${id}/desactivar`);
      setToast({ type: "success", message: "Usuario desactivado" });
      fetchData();
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo desactivar" });
    }
  }

  function abrirReset(u) {
    setResetUserId(u.id);
    setResetUserNombre(u.nombre);
    setNuevaPassword("");
    setOpenReset(true);
  }

  async function resetPassword() {
    if (!nuevaPassword) {
      setToast({ type: "error", message: "Ingresá la nueva contraseña" });
      return;
    }
    try {
      setResetLoading(true);
      await axiosClient.patch(`/admin/usuarios/${resetUserId}/reset-password`, { nueva_password: nuevaPassword });
      setToast({ type: "success", message: "Contraseña reseteada correctamente" });
      setOpenReset(false);
      setNuevaPassword("");
    } catch (err) {
      setToast({ type: "error", message: err?.response?.data?.error || "No se pudo resetear la contraseña" });
    } finally {
      setResetLoading(false);
    }
  }

  if (user?.rol !== "ADMIN") {
    return (
      <InternoLayout active="usuarios">
        <div className="card">No tenés permisos para ver esta sección.</div>
      </InternoLayout>
    );
  }

  return (
    <InternoLayout active="usuarios">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Gestión de Usuarios</h1>
        <button className="btn btn-primary" onClick={() => setOpenNuevo(true)}>➕ Nuevo Usuario</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Activo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.rol}</td>
                  <td>{u.activo ? "Sí" : "No"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      {u.activo ? (
                        <button className="btn btn-danger" onClick={() => desactivar(u.id)}>Desactivar</button>
                      ) : (
                        <span style={{ color: "var(--gray-500)" }}>—</span>
                      )}
                      <button className="btn btn-outline" onClick={() => abrirReset(u)}>🔑 Reset Pass</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal — Nuevo Usuario */}
      <Modal
        open={openNuevo}
        title="Nuevo Usuario"
        onClose={() => setOpenNuevo(false)}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setOpenNuevo(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={crear}>Crear Usuario</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nombre Completo *</label>
          <input className="form-input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Juan Pérez" />
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="empleado@rdam.gob.ar" />
        </div>
        <div className="form-group">
          <label className="form-label">Contraseña *</label>
          <input
            className="form-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres, una mayúscula y un número"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Rol *</label>
          <select className="form-input" value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="">Seleccionar...</option>
            <option value="OPERADOR">OPERADOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
      </Modal>

      {/* Modal — Reset Password */}
      <Modal
        open={openReset}
        title={`🔑 Resetear contraseña — ${resetUserNombre}`}
        onClose={() => { setOpenReset(false); setNuevaPassword(""); }}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => { setOpenReset(false); setNuevaPassword(""); }}>Cancelar</button>
            <button className="btn btn-primary" onClick={resetPassword} disabled={resetLoading}>
              {resetLoading ? "Guardando..." : "Confirmar"}
            </button>
          </>
        }
      >
        <p style={{ marginBottom: 16, color: "var(--gray-600)", fontSize: 14 }}>
          La nueva contraseña debe tener al menos 8 caracteres, una mayúscula y un número.
        </p>
        <div className="form-group">
          <label className="form-label">Nueva Contraseña *</label>
          <input
            className="form-input"
            type="password"
            value={nuevaPassword}
            onChange={(e) => setNuevaPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
          />
        </div>
      </Modal>

      <Toast toast={toast} clearToast={() => setToast(null)} />
    </InternoLayout>
  );
}