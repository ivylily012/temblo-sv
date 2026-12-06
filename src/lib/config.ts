// Configuración central leída desde variables de entorno (.env.local).
// Si una variable no existe, usamos un valor por defecto seguro para que
// la app funcione igual en local y en Vercel.

function numero(valor: string | undefined, porDefecto: number): number {
  const n = Number(valor);
  return Number.isFinite(n) && valor !== undefined && valor !== "" ? n : porDefecto;
}

export const config = {
  usgsBase: process.env.USGS_API_BASE ?? "https://earthquake.usgs.gov/fdsnws/event/1",
  openMeteoBase: process.env.OPEN_METEO_API_BASE ?? "https://api.open-meteo.com/v1",
  // Rectángulo que cubre El Salvador y la costa del Pacífico cercana,
  // que es donde ocurren la mayoría de sismos que sentimos.
  region: {
    minLat: numero(process.env.SV_MIN_LAT, 12.0),
    maxLat: numero(process.env.SV_MAX_LAT, 14.9),
    minLon: numero(process.env.SV_MIN_LON, -91.0),
    maxLon: numero(process.env.SV_MAX_LON, -86.8),
  },
  timeoutMs: numero(process.env.API_TIMEOUT_MS, 8000),
} as const;

export const ZONA_HORARIA = "America/El_Salvador";

// San Salvador, para calcular distancias "desde la capital".
export const SAN_SALVADOR = { lat: 13.6929, lon: -89.2182 } as const;
