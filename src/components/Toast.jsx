import { useEffect } from "react";

export function Toast({ toast, clearToast }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => clearToast(), 3000);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div id="toast" className={`toast toast-${toast.type} active`}>
      <span id="toast-message">{toast.message}</span>
    </div>
  );
}
