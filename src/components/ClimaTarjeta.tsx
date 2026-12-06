import { connection } from "next/server";
import { obtenerClima } from "@/lib/clima";
import type { Clima } from "@/lib/types";

// Solo la petición va dentro del try/catch; el JSX se arma afuera
// (regla react-hooks/error-boundaries).
async function climaSeguro(lat: number, lon: number): Promise<Clima | null> {
  await connection();
  try {
    return await obtenerClima(lat, lon);
  } catch {
    return null;
  }
}

// Server Component asíncrono. Si Open-Meteo falla, mostramos un aviso
// pequeño en lugar de romper toda la página (el clima es "extra").
export default async function ClimaTarjeta({ lat, lon, compacto = false }: { lat: number; lon: number; compacto?: boolean }) {
  const c = await climaSeguro(lat, lon);

  if (!c) {
    return <p className="rounded-xl bg-anil-50 p-3 text-sm text-anil-700">Clima no disponible por ahora.</p>;
  }

  if (compacto) {
    return (
      <p className="text-sm text-anil-800">
        <span aria-hidden>{c.emoji}</span> {c.temperatura} °C · {c.descripcion} · viento {c.vientoKmh} km/h
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-anil-100 bg-white p-5">
      <h2 className="font-bold">Clima ahora en el epicentro</h2>
      <div className="mt-3 flex items-center gap-4">
        <span className="text-4xl" aria-hidden>
          {c.emoji}
        </span>
        <div>
          <p className="text-3xl font-extrabold">{c.temperatura} °C</p>
          <p className="text-sm text-anil-700">
            {c.descripcion} · humedad {c.humedad} % · viento {c.vientoKmh} km/h
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-anil-600">Fuente: Open-Meteo</p>
    </div>
  );
}
