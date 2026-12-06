import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import SismoCard from "@/components/SismoCard";
import { EsqueletoBloque, EsqueletoTarjetas } from "@/components/Esqueleto";
import { nivelMagnitud, obtenerSismos } from "@/lib/usgs";

// Página de inicio = Server Component.
// El "hero" es estático (se prerenderiza) y el resumen de las últimas 24 h
// se transmite (streaming) dentro de <Suspense> cuando llegan los datos de USGS.
export default function Inicio() {
  return (
    <div className="space-y-12">
      <section className="motion-safe:animate-aparecer overflow-hidden rounded-3xl bg-anil-950 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-lava-400">Monitor sísmico ciudadano</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
          ¿Sentiste que se movió el piso? <span className="text-lava-400">Aquí lo confirmás.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-anil-100">
          En El Salvador tiembla seguido. Esta app junta los datos de USGS para que en segundos sepás dónde fue, qué tan
          fuerte y si tenés que preocuparte.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/sismos" className="rounded-full bg-lava-500 px-6 py-3 font-semibold text-anil-950 transition hover:bg-lava-400">
            Ver sismos recientes
          </Link>
          <Link href="/mochila" className="rounded-full border border-anil-300 px-6 py-3 font-semibold transition hover:bg-anil-800">
            Armar mi mochila 🎒
          </Link>
        </div>
      </section>

      <section aria-labelledby="titulo-hoy" className="space-y-4">
        <h2 id="titulo-hoy" className="text-2xl font-bold">
          Últimas 24 horas
        </h2>
        <Suspense
          fallback={
            <div className="space-y-4">
              <EsqueletoBloque alto="h-28" />
              <EsqueletoTarjetas cantidad={3} />
            </div>
          }
        >
          <ResumenHoy />
        </Suspense>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Atajo href="/sismos" emoji="📈" titulo="Explorá el historial" texto="Filtrá por magnitud, periodo y lugar." />
        <Atajo href="/volcanes" emoji="🌋" titulo="Nuestros volcanes" texto="Clima en la cumbre y actividad cercana." />
        <Atajo href="/mochila" emoji="🎒" titulo="Mochila de emergencia" texto="Tu checklist se guarda en este dispositivo." />
      </section>
    </div>
  );
}

// Función de datos (no es un componente): aquí sí se vale leer la hora actual.
async function cargarResumen() {
  await connection(); // estos datos cambian por minuto: se calculan en cada visita
  const sismos = await obtenerSismos({ periodo: "dia", magMin: 1, limite: 200 });
  return { sismos, ahora: Date.now() };
}

// Server Component asíncrono: pide los datos directamente en el servidor,
// sin pasar por el navegador ni exponer la URL de la API.
async function ResumenHoy() {
  const { sismos, ahora } = await cargarResumen();

  if (sismos.length === 0) {
    return (
      <p className="rounded-2xl bg-emerald-50 p-6 text-emerald-900">
        Tranqui 😌: USGS no reporta sismos en la zona en las últimas 24 horas.
      </p>
    );
  }

  const mayor = sismos.reduce((a, b) => (b.magnitud > a.magnitud ? b : a));
  const sentidos = sismos.filter((s) => (s.reportesSentido ?? 0) > 0).length;
  const nivel = nivelMagnitud(mayor.magnitud);

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Dato titulo="Sismos registrados" valor={String(sismos.length)} />
        <Dato titulo="Magnitud más alta" valor={`${mayor.magnitud.toFixed(1)} · ${nivel.etiqueta}`} />
        <Dato titulo="Reportados como sentidos" valor={String(sentidos)} />
      </dl>
      <h3 className="pt-2 font-semibold text-anil-700">Los más recientes</h3>
      <div className="grid gap-3">
        {sismos.slice(0, 3).map((s) => (
          <SismoCard key={s.id} sismo={s} ahora={ahora} />
        ))}
      </div>
    </div>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-anil-100 bg-white p-5">
      <dt className="text-sm text-anil-600">{titulo}</dt>
      <dd className="mt-1 text-2xl font-extrabold text-anil-950">{valor}</dd>
    </div>
  );
}

function Atajo({ href, emoji, titulo, texto }: { href: string; emoji: string; titulo: string; texto: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-anil-100 bg-white p-6 transition hover:-translate-y-0.5 hover:border-lava-400">
      <span className="text-3xl" aria-hidden>
        {emoji}
      </span>
      <h3 className="mt-3 font-bold">{titulo}</h3>
      <p className="mt-1 text-sm text-anil-700">{texto}</p>
    </Link>
  );
}
