export type Periodo = "dia" | "semana" | "mes";

export interface Sismo {
  id: string;
  magnitud: number;
  lugar: string;
  /** Fecha del evento en milisegundos (UTC). */
  fecha: number;
  profundidadKm: number;
  lat: number;
  lon: number;
  /** Número de reportes "Did you feel it?" enviados a USGS. */
  reportesSentido: number | null;
  tsunami: boolean;
  urlUsgs: string;
}

export interface RespuestaSismos {
  actualizado: string;
  periodo: Periodo;
  magMin: number;
  total: number;
  sismos: Sismo[];
}

export interface Clima {
  temperatura: number;
  humedad: number;
  vientoKmh: number;
  codigo: number;
  descripcion: string;
  emoji: string;
}

export interface Volcan {
  slug: string;
  nombre: string;
  alias: string;
  departamento: string;
  alturaM: number;
  lat: number;
  lon: number;
  ultimaActividad: string;
  dato: string;
}
