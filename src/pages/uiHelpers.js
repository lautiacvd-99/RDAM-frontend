export function badgeClass(estado) {
  switch (estado) {
    case "PENDIENTE_PAGO": return "badge badge-pendiente";
    case "PAGADA": return "badge badge-pagada";
    case "PENDIENTE_REVISION": return "badge badge-pendiente-revision";
    case "EN_REVISION": return "badge badge-revision";
    case "APROBADA": return "badge badge-aprobada";
    case "RECHAZADA": return "badge badge-rechazada";
    case "CERTIFICADO_EMITIDO": return "badge badge-certificado-emitido";
    default: return "badge";
  }
}

export function formatISO(iso) {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    return d.toLocaleString("es-AR");
  } catch { return iso; }
}
