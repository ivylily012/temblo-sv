import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ClimaTarjeta from "@/components/ClimaTarjeta";
import LoSentiste from "@/components/LoSentiste";
import { EsqueletoBloque } from "@/components/Esqueleto";
import { SAN_SALVADOR } from "@/lib/config";
import { fechaHora } from "@/lib/formato";
import { distanciaKm, nivelMagnitud, obtenerSismo } from "@/lib/usgs";

// Ruta dinámica: /sismos/us7000abcd
// Server Component que pide el detalle a USGS. Mientras carga se muestra
// ./loading.tsx; si USGS falla, ./error.tsx; si no existe, ./not-found.tsx.
export default async function DetalleSismo({ params }: PageProps<"/sismos/[id]">) {
  const { id } = await params;
  const sismo = await obtenerSismo(id);
  if (!sismo) notFound();

  const nivel = nivelMagnitud(sismo.magnitud);
  const kmCapital = distanciaKm(sismo, SAN_SALVADOR);
  const d = 0.6; // margen del mapa en grados
  const mapa = `https://www.openstreetmap.org/export/embed.html?bbox=${sismo.lon - d},${sismo.lat - d},${sismo.lon + d},${sismo.lat + d}&layer=mapnik&marker=${sismo.lat},${sismo.lon}`;

  return (
    <article className="space-y-6">
      <Link href="/sismos" className="text-sm font-semibold text-anil-600 hover:underline">
        ← Volver a la lista
      </Link>

      <header className="flex flex-col gap-5 rounded-3xl bg-anil-950 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div className={`flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl ${nivel.clases}`}>
          <span className="text-5xl font-extrabold leading-none">{sismo.magnitud.toFixed(1)}</span>
          <span className="mt-1 text-xs font-bold uppercase tracking-wide">{nivel.etiqueta}</span>
        </div>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{sismo.lugar}</h1>
          <p className="mt-2 text-anil-100">
            <time dateTime={new Date(sismo.fecha).toISOString()}>{fechaHora(sismo.fecha)}</time> (hora de El Salvador)
          </p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Dato titulo="Profundidad" valor={`${sismo.profundidadKm} km`} />
        <Dato titulo="Distancia a San Salvador" valor={`${kmCapital} km`} />
        <Dato titulo="Personas que lo reportaron" valor={String(sismo.reportesSentido ?? 0)} />
        <Dato titulo="Alerta de tsunami" valor={sismo.tsunami ? "Sí ⚠️" : "No"} />
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-2xl border border-anil-100 bg-white">
          <iframe
            title={`Mapa del epicentro: ${sismo.lugar}`}
            src={mapa}
            className="h-80 w-full sm:h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <p className="px-4 py-2 text-xs text-anil-600">
            Coordenadas: {sismo.lat.toFixed(3)}, {sismo.lon.toFixed(3)} · Mapa © OpenStreetMap
          </p>
        </div>

        <div className="space-y-4">
          <LoSentiste id={sismo.id} />
          <Suspense fallback={<EsqueletoBloque alto="h-36" />}>
            <ClimaTarjeta lat={sismo.lat} lon={sismo.lon} />
          </Suspense>
          <Recomendacion magnitud={sismo.magnitud} />
          <a
            href={sismo.urlUsgs}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl border border-anil-100 bg-white p-4 text-sm font-semibold text-anil-700 hover:border-lava-400"
          >
            Ver ficha oficial en USGS ↗
          </a>
        </div>
      </div>
    </article>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-anil-100 bg-white p-4">
      <dt className="text-xs text-anil-600">{titulo}</dt>
      <dd className="mt-1 text-xl font-extrabold">{valor}</dd>
    </div>
  );
}

function Recomendacion({ magnitud }: { magnitud: number }) {
  const texto =
    magnitud >= 5
      ? "Revisá tu casa por grietas o fugas de gas, alejate de estructuras dañadas y seguí los avisos oficiales de Protección Civil."
      : magnitud >= 4
        ? "Probablemente se sintió en varias zonas. Buen momento para revisar que tu mochila de emergencia esté lista."
        : "Sismo pequeño, normal en nuestra zona. No hace falta hacer nada, pero nunca está de más estar preparados.";
  return (
    <div className="rounded-2xl bg-lava-300/25 p-4 text-sm text-anil-900">
      <p className="font-bold">¿Y ahora qué?</p>
      <p className="mt-1">{texto}</p>
      <Link href="/mochila" className="mt-2 inline-block font-semibold underline">
        Revisar mi mochila →
      </Link>
    </div>
  );
}
