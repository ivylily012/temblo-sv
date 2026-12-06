import { config } from "./config";
import type { Periodo, Sismo } from "./types";

// Servicio que habla con la API pública FDSN de USGS.
// Documentación: https://earthquake.usgs.gov/fdsnws/event/1/

export const DIAS_POR_PERIODO: Record<Periodo, number> = {
  dia: 1,
  semana: 7,
  mes: 30,
};

export const ETIQUETA_PERIODO: Record<Periodo, string> = {
  dia: "Últimas 24 horas",
  semana: "Últimos 7 días",
  mes: "Últimos 30 días",
};

export function esPeriodo(valor: unknown): valor is Periodo {
  return valor === "dia" || valor === "semana" || valor === "mes";
}

interface FeatureUsgs {
  id: string;
  properties: {
    mag: number | null;
    place: string | null;
    time: number;
    felt: number | null;
    tsunami: number;
    url: string;
  };
  geometry: { coordinates: [number, number, number] };
}

function aSismo(f: FeatureUsgs): Sismo {
  const [lon, lat, profundidad] = f.geometry.coordinates;
  return {
    id: f.id,
    magnitud: Math.round((f.properties.mag ?? 0) * 10) / 10,
    lugar: traducirLugar(f.properties.place ?? "Ubicación desconocida"),
    fecha: f.properties.time,
    profundidadKm: Math.round(profundidad * 10) / 10,
    lat,
    lon,
    reportesSentido: f.properties.felt,
    tsunami: f.properties.tsunami === 1,
    urlUsgs: f.properties.url,
  };
}

async function pedir(url: string): Promise<Response> {
  try {
    return await fetch(url, {
      signal: AbortSignal.timeout(config.timeoutMs),
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("No pudimos conectarnos con el servicio sismológico de USGS. Revisá tu conexión e intentá de nuevo.");
  }
}

export async function obtenerSismos(opciones: {
  periodo: Periodo;
  magMin: number;
  limite?: number;
}): Promise<Sismo[]> {
  const { periodo, magMin, limite = 100 } = opciones;
  const inicio = new Date(Date.now() - DIAS_POR_PERIODO[periodo] * 24 * 60 * 60 * 1000);
  const { minLat, maxLat, minLon, maxLon } = config.region;

  const params = new URLSearchParams({
    format: "geojson",
    orderby: "time",
    starttime: inicio.toISOString(),
    minmagnitude: String(magMin),
    minlatitude: String(minLat),
    maxlatitude: String(maxLat),
    minlongitude: String(minLon),
    maxlongitude: String(maxLon),
    limit: String(limite),
  });

  const res = await pedir(`${config.usgsBase}/query?${params}`);
  if (!res.ok) {
    throw new Error(`USGS respondió con estado ${res.status}. Intentá de nuevo en unos minutos.`);
  }
  const datos = (await res.json()) as { features: FeatureUsgs[] };
  return datos.features.map(aSismo);
}

/** Devuelve el sismo o `null` si USGS no lo conoce. */
export async function obtenerSismo(id: string): Promise<Sismo | null> {
  // Los ids de USGS son alfanuméricos (ej. "us7000abcd"); validamos antes de llamar.
  if (!/^[a-z0-9]{4,30}$/i.test(id)) return null;

  const res = await pedir(`${config.usgsBase}/query?${new URLSearchParams({ eventid: id, format: "geojson" })}`);
  if (res.status === 404 || res.status === 204) return null;
  if (!res.ok) {
    throw new Error(`USGS respondió con estado ${res.status} al buscar el sismo.`);
  }
  return aSismo((await res.json()) as FeatureUsgs);
}

// ---------- Utilidades de presentación ----------

const RUMBOS: Record<string, string> = {
  N: "norte",
  NNE: "nor-noreste",
  NE: "noreste",
  ENE: "este-noreste",
  E: "este",
  ESE: "este-sureste",
  SE: "sureste",
  SSE: "sur-sureste",
  S: "sur",
  SSW: "sur-suroeste",
  SW: "suroeste",
  WSW: "oeste-suroeste",
  W: "oeste",
  WNW: "oeste-noroeste",
  NW: "noroeste",
  NNW: "nor-noroeste",
};

/** "23 km SSW of Acajutla, El Salvador" → "23 km al sur-suroeste de Acajutla, El Salvador" */
export function traducirLugar(lugar: string): string {
  const coincidencia = lugar.match(/^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/);
  if (coincidencia) {
    const [, km, rumbo, sitio] = coincidencia;
    return `${km} km al ${RUMBOS[rumbo] ?? rumbo} de ${sitio}`;
  }
  return lugar
    .replace(/^off the coast of /i, "Frente a la costa de ")
    .replace(/^near the coast of /i, "Cerca de la costa de ")
    .replace(/^offshore /i, "Mar adentro, ");
}

export interface NivelMagnitud {
  etiqueta: string;
  clases: string;
}

/** Escala sencilla para que se entienda sin ser sismóloga. */
export function nivelMagnitud(m: number): NivelMagnitud {
  if (m >= 6) return { etiqueta: "Muy fuerte", clases: "bg-red-700 text-white" };
  if (m >= 5) return { etiqueta: "Fuerte", clases: "bg-red-600 text-white" };
  if (m >= 4) return { etiqueta: "Moderado", clases: "bg-orange-500 text-stone-950" };
  if (m >= 3) return { etiqueta: "Leve", clases: "bg-amber-300 text-stone-950" };
  return { etiqueta: "Micro", clases: "bg-emerald-200 text-stone-950" };
}

/** Distancia en km entre dos coordenadas (fórmula de haversine). */
export function distanciaKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)));
}
