import Link from "next/link";
import { fechaHora, haceCuanto } from "@/lib/formato";
import { nivelMagnitud } from "@/lib/usgs";
import type { Sismo } from "@/lib/types";

// Componente "compartido": no usa hooks, así que funciona tanto dentro de
// Server Components (inicio) como de Client Components (explorador).
export default function SismoCard({ sismo, ahora }: { sismo: Sismo; ahora: number }) {
  const nivel = nivelMagnitud(sismo.magnitud);

  return (
    <Link
      href={`/sismos/${sismo.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-anil-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-lava-400 hover:shadow-md"
    >
      <div
        className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl ${nivel.clases}`}
        aria-label={`Magnitud ${sismo.magnitud.toFixed(1)}, ${nivel.etiqueta}`}
      >
        <span className="text-2xl font-extrabold leading-none">{sismo.magnitud.toFixed(1)}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wide">{nivel.etiqueta}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-anil-950 group-hover:text-anil-700">{sismo.lugar}</p>
        <p className="text-sm text-anil-700">
          <time dateTime={new Date(sismo.fecha).toISOString()}>{fechaHora(sismo.fecha)}</time>
          <span aria-hidden> · </span>
          {haceCuanto(sismo.fecha, ahora)}
        </p>
        <p className="text-xs text-anil-600">Profundidad: {sismo.profundidadKm} km</p>
      </div>
      <span aria-hidden className="text-anil-300 transition group-hover:translate-x-1 group-hover:text-lava-500">
        →
      </span>
    </Link>
  );
}
