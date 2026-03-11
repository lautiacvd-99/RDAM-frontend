import { create } from "zustand";

const LS_KEY = "rdam_auth";

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch { return null; }
}

export const useAuthStore = create((set, get) => {
  const initial = typeof window !== "undefined" ? load() : null;
  return {
    token: initial?.token || null,
    user: initial?.user || null, // { tipo: 'ciudadano'|'interno', email, rol, nombre, id }
    setAuth: (token, user) => {
      localStorage.setItem(LS_KEY, JSON.stringify({ token, user }));
      set({ token, user });
    },
    logout: () => {
      localStorage.removeItem(LS_KEY);
      set({ token: null, user: null });
    },
  };
});
