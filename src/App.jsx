import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LandingCiudadano } from "./pages/ciudadano/LandingCiudadano";
import { ValidarOTP } from "./pages/ciudadano/ValidarOTP";
import { MisSolicitudes } from "./pages/ciudadano/MisSolicitudes";
import { DetalleSolicitudCiudadano } from "./pages/ciudadano/DetalleSolicitudCiudadano";

import { LoginInterno } from "./pages/interno/LoginInterno";
import { DashboardInterno } from "./pages/interno/DashboardInterno";
import { DetalleSolicitudInterno } from "./pages/interno/DetalleSolicitudInterno";
import { GestionUsuarios } from "./pages/interno/GestionUsuarios";

import { RequireAuth } from "./components/RequireAuth";
import { PagoResultado } from "./pages/ciudadano/PagoResultado";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingCiudadano />} />
        <Route path="/otp" element={<ValidarOTP />} />

        <Route path="/ciudadano/solicitudes" element={
          <RequireAuth tipo="ciudadano"><MisSolicitudes /></RequireAuth>
        } />
        <Route path="/ciudadano/solicitudes/:id" element={
          <RequireAuth tipo="ciudadano"><DetalleSolicitudCiudadano /></RequireAuth>
        } />

        <Route path="/interno/login" element={<LoginInterno />} />
        <Route path="/interno/solicitudes" element={
          <RequireAuth tipo="interno"><DashboardInterno /></RequireAuth>
        } />
        <Route path="/interno/solicitudes/:id" element={
          <RequireAuth tipo="interno"><DetalleSolicitudInterno /></RequireAuth>
        } />
        <Route path="/interno/usuarios" element={
          <RequireAuth tipo="interno"><GestionUsuarios /></RequireAuth>
        } />

        <Route path="/pago/resultado" element={
          <RequireAuth tipo="ciudadano"><PagoResultado /></RequireAuth>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
