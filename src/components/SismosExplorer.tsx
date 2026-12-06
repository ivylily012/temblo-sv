"use client";

import { useEffect, useMemo, useState } from "react";
import SismoCard from "./SismoCard";
import { EsqueletoTarjetas } from "./Esqueleto";
import type { Periodo, RespuestaSismos } from "@/lib/types";

const PERIODOS: { valor: Periodo; texto: string }[] = [
  { valor: "dia", texto: "24 h" },
  { valor: "semana", texto: "7 días" },
  { valor: "mes", texto: "30 días" },
];

const MAGNITUDES = [1, 2.5, 3.5, 4.5];
const REFRESCO_MS = 2 * 60 * 1000;

type Resultado = { clave: string; datos?: RespuestaSismos; error?: string };

// Client Component: los filtros cambian en el navegador sin recargar la página.
// Consume nuestro Route Handler /api/sismos (no a USGS directamente).
export default function SismosExplorer() {
  const [periodo, setPeriodo] = useState<Periodo>("semana");
  const [magMin, setMagMin] = useState(2.5);
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<"reciente" | "magnitud">("reciente");
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [ahora, setAhora] = useState(0);

  // Cada combinación de filtros (o reintento) es una "clave" distinta.
  const clave = `${periodo}|${magMin}|${intento}`;

  useEffect(() => {
    const controlador = new AbortController();
    const params = new URLSearchParams({ periodo, magMin: String(magMin), limite: "200" });

    fetch(`/api/sismos?${params}`, { signal: controlador.signal })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
        setResultado({ clave, datos: json as RespuestaSismos });
        setAhora(Date.now());
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return; // el usuario cambió de filtro
        setResultado({ clave, error: e instanceof Error ? e.message : "No se pudo cargar la información." });
      });

    // Si el filtro cambia antes de que responda, cancelamos la petición anterior.
    return () => controlador.abort();
  }, [clave, periodo, magMin]);

  // Actualización automática cada 2 minutos, como un monitor de verdad.
  useEffect(() => {
    const id = setInterval(() => setIntento((n) => n + 1), REFRESCO_MS);
    return () => clearInterval(id);
  }, []);

  const cargando = resultado?.clave !== clave;
  const datos = resultado?.datos;

  // Filtro por texto y orden: se calculan en el cliente sin volver a pedir datos.
  const visibles = useMemo(() => {
    const lista = (datos?.sismos ?? []).filter((s) => s.lugar.toLowerCase().includes(busqueda.trim().toLowerCase()));
    return orden === "magnitud" ? [...lista].sort((a, b) => b.magnitud - a.magnitud) : lista;
  }, [datos, busqueda, orden]);

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit space-y-6 rounded-2xl border border-anil-100 bg-white p-5 lg:sticky lg:top-20" aria-label="Filtros">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-anil-700">Periodo</legend>
          <div className="grid grid-cols-3 gap-2">
            {PERIODOS.map((p) => (
              <button
                key={p.valor}
                type="button"
                aria-pressed={periodo === p.valor}
                onClick={() => setPeriodo(p.valor)}
                className={`rounded-lg px-2 py-2 text-sm font-semibold transition ${
                  periodo === p.valor ? "bg-anil-950 text-white" : "bg-anil-50 text-anil-800 hover:bg-anil-100"
                }`}
              >
                {p.texto}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="magnitud" className="mb-2 block text-sm font-semibold text-anil-700">
            Magnitud mínima: <span className="text-lava-600">{magMin.toFixed(1)}</span>
          </label>
          <select
            id="magnitud"
            value={magMin}
            onChange={(e) => setMagMin(Number(e.target.value))}
            className="w-full rounded-lg border border-anil-200 bg-white px-3 py-2"
          >
            {MAGNITUDES.map((m) => (
              <option key={m} value={m}>
                {m.toFixed(1)} o más
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="busqueda" className="mb-2 block text-sm font-semibold text-anil-700">
            Buscar lugar
          </label>
          <input
            id="busqueda"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej. Acajutla, La Libertad…"
            className="w-full rounded-lg border border-anil-200 px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="orden" className="mb-2 block text-sm font-semibold text-anil-700">
            Ordenar por
          </label>
          <select
            id="orden"
            value={orden}
            onChange={(e) => setOrden(e.target.value as "reciente" | "magnitud")}
            className="w-full rounded-lg border border-anil-200 bg-white px-3 py-2"
          >
            <option value="reciente">Más recientes</option>
            <option value="magnitud">Mayor magnitud</option>
          </select>
        </div>
      </aside>

      <section aria-live="polite" aria-busy={cargando} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-anil-700">
          <p>
            {datos ? (
              <>
                <strong className="text-anil-950">{visibles.length}</strong> de {datos.total} sismos
              </>
            ) : (
              "Consultando USGS…"
            )}
            {cargando && datos && <span className="ml-2 animate-pulse text-lava-600">actualizando…</span>}
          </p>
          <button
            type="button"
            onClick={() => setIntento((n) => n + 1)}
            className="rounded-full border border-anil-200 px-3 py-1 font-medium hover:bg-anil-50"
          >
            ↻ Actualizar
          </button>
        </div>

        {resultado?.error && !cargando ? (
          <div role="alert" className="rounded-2xl border border-lava-300 bg-lava-300/20 p-6">
            <p className="font-semibold">No pudimos traer los sismos 😕</p>
            <p className="mt-1 text-sm text-anil-800">{resultado.error}</p>
            <button
              type="button"
              onClick={() => setIntento((n) => n + 1)}
              className="mt-4 rounded-full bg-lava-500 px-4 py-2 text-sm font-semibold text-anil-950 hover:bg-lava-400"
            >
              Reintentar
            </button>
          </div>
        ) : !datos ? (
          <EsqueletoTarjetas cantidad={6} />
        ) : visibles.length === 0 ? (
          <p className="rounded-2xl bg-emerald-50 p-6 text-emerald-900">
            No hay sismos con esos filtros. ¡Buenas noticias! 🙌
          </p>
        ) : (
          <div className={`grid gap-3 transition-opacity ${cargando ? "opacity-60" : ""}`}>
            {visibles.map((s) => (
              <SismoCard key={s.id} sismo={s} ahora={ahora} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
