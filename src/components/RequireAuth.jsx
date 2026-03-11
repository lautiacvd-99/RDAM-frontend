import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export function RequireAuth({ children, tipo }) {
  const { token, user } = useAuthStore();
  if (!token || !user) return <Navigate to="/" replace />;
  if (tipo && user.tipo !== tipo) return <Navigate to="/" replace />;
  return children;
}
