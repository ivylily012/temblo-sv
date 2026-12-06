import { config, ZONA_HORARIA } from "./config";
import type { Clima } from "./types";

// Open-Meteo: API de clima gratuita y sin API key. https://open-meteo.com/

const CODIGOS: Record<number, [string, string]> = {
  0: ["Despejado", "☀️"],
  1: ["Mayormente despejado", "🌤️"],
  2: ["Parcialmente nublado", "⛅"],
  3: ["Nublado", "☁️"],
  45: ["Neblina", "🌫️"],
  48: ["Neblina con escarcha", "🌫️"],
  51: ["Llovizna ligera", "🌦️"],
  53: ["Llovizna", "🌦️"],
  55: ["Llovizna intensa", "🌧️"],
  61: ["Lluvia ligera", "🌦️"],
  63: ["Lluvia", "🌧️"],
  65: ["Lluvia fuerte", "🌧️"],
  80: ["Chubascos", "🌦️"],
  81: ["Chubascos fuertes", "🌧️"],
  82: ["Chubascos violentos", "⛈️"],
  95: ["Tormenta eléctrica", "⛈️"],
  96: ["Tormenta con granizo", "⛈️"],
  99: ["Tormenta con granizo fuerte", "⛈️"],
};

export async function obtenerClima(lat: number, lon: number): Promise<Clima> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
    timezone: ZONA_HORARIA,
  });

  let res: Response;
  try {
    res = await fetch(`${config.openMeteoBase}/forecast?${params}`, {
      signal: AbortSignal.timeout(config.timeoutMs),
    });
  } catch {
    throw new Error("No pudimos consultar el clima en Open-Meteo.");
  }
  if (!res.ok) throw new Error(`Open-Meteo respondió con estado ${res.status}.`);

  const datos = (await res.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      weather_code: number;
      wind_speed_10m: number;
    };
  };
  const c = datos.current;
  const [descripcion, emoji] = CODIGOS[c.weather_code] ?? ["Condición desconocida", "🌡️"];
  return {
    temperatura: Math.round(c.temperature_2m),
    humedad: Math.round(c.relative_humidity_2m),
    vientoKmh: Math.round(c.wind_speed_10m),
    codigo: c.weather_code,
    descripcion,
    emoji,
  };
}
