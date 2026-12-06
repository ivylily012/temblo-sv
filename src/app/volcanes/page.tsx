import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import ClimaTarjeta from "@/components/ClimaTarjeta";
import { EsqueletoBloque } from "@/components/Esqueleto";
import { VOLCANES } from "@/lib/volcanes";
import { distanciaKm, obtenerSismos } from "@/lib/usgs";

export const metadata: Metadata = {
  title: "Volcanes de El Salvador",
  description: "Clima actual en la cumbre de los principales volcanes de El Salvador y sismos registrados cerca en los últimos 30 días.",
};

const RADIO_KM = 40;

// Server Component: la información fija de cada volcán se prerenderiza,
// y el clima y la actividad sísmica se transmiten con <Suspense>.
export default function VolcanesPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-lava-600">Tierra de volcanes</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Nuestros volcanes 🌋</h1>
        <p className="max-w-2xl text-anil-700">
          El Salvador tiene más de 20 volcanes. Aquí van seis de los más conocidos, con el clima en su cumbre y cuántos sismos
          hubo cerca en el último mes.
        </p>
      </header>

      <section aria-labelledby="titulo-actividad" className="rounded-3xl bg-anil-950 p-6 text-white">
        <h2 id="titulo-actividad" className="text-lg font-bold">
          Sismos a menos de {RADIO_KM} km en los últimos 30 días
        </h2>
        <Suspense fallback={<div className="mt-4 h-20 animate-pulse rounded-2xl bg-anil-800" />}>
          <ActividadCercana />
        </Suspense>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VOLCANES.map((v) => (
          <li key={v.slug} className="flex flex-col rounded-2xl border border-anil-100 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-lava-600">{v.departamento}</p>
            <h2 className="mt-1 text-xl font-bold">{v.nombre}</h2>
            <p className="text-sm italic text-anil-600">{v.alias}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-anil-600">Altura</dt>
                <dd className="font-semibold">{v.alturaM.toLocaleString("es-SV")} m s. n. m.</dd>
              </div>
              <div>
                <dt className="text-anil-600">Última actividad</dt>
                <dd className="font-semibold">{v.ultimaActividad}</dd>
              </div>
            </dl>
            <p className="mt-3 flex-1 text-sm text-anil-800">{v.dato}</p>
            <div className="mt-4 border-t border-anil-100 pt-3">
              <Suspense fallback={<EsqueletoBloque alto="h-5" />}>
                <ClimaTarjeta lat={v.lat} lon={v.lon} compacto />
              </Suspense>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Una sola llamada a USGS para todo el mes, y contamos en el servidor.
async function ActividadCercana() {
  await connection();
  const sismos = await obtenerSismos({ periodo: "mes", magMin: 1, limite: 1000 });
  const conteos = VOLCANES.map((v) => ({
    v,
    total: sismos.filter((s) => distanciaKm(s, v) <= RADIO_KM).length,
  })).sort((a, b) => b.total - a.total);
  const maximo = Math.max(1, ...conteos.map((c) => c.total));

  return (
    <ul className="mt-4 space-y-2">
      {conteos.map(({ v, total }) => (
        <li key={v.slug} className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr_3rem]">
          <span className="truncate">{v.nombre.replace(/^Volcán de /, "")}</span>
          <span className="h-3 overflow-hidden rounded-full bg-anil-800" aria-hidden>
            <span className="block h-full rounded-full bg-lava-500" style={{ width: `${(total / maximo) * 100}%` }} />
          </span>
          <span className="text-right font-bold">{total}</span>
        </li>
      ))}
    </ul>
  );
}
