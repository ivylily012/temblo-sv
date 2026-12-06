import { ZONA_HORARIA } from "./config";

// Siempre formateamos con la zona horaria de El Salvador y el mismo locale,
// así el servidor (Vercel corre en UTC) y el navegador muestran la misma hora.

const formatoFechaHora = new Intl.DateTimeFormat("es-SV", {
  timeZone: ZONA_HORARIA,
  dateStyle: "medium",
  timeStyle: "short",
});

export function fechaHora(ms: number): string {
  return formatoFechaHora.format(new Date(ms));
}

export function haceCuanto(ms: number, ahora: number): string {
  const minutos = Math.round((ahora - ms) / 60000);
  if (minutos < 1) return "hace un momento";
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.round(horas / 24);
  return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}
