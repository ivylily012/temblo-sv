"use client";

import Link from "next/link";
import { useEffect } from "react";

// Error boundary solo para el detalle: si USGS falla aquí,
// el resto de la app (navegación, footer) sigue funcionando.
export default function ErrorDetalle({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Error en detalle de sismo:", error);
  }, [error]);

  return (
    <div className="rounded-3xl border border-lava-300 bg-white p-8" role="alert">
      <h1 className="text-xl font-bold">No pudimos cargar este sismo</h1>
      <p className="mt-2 text-anil-700">
        El servicio de USGS no respondió como esperábamos. Puede ser algo temporal: probá de nuevo en un momento.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="rounded-full bg-lava-500 px-5 py-2.5 font-semibold text-anil-950">
          Intentar de nuevo
        </button>
        <Link href="/sismos" className="rounded-full border border-anil-200 px-5 py-2.5 font-semibold">
          Volver a la lista
        </Link>
      </div>
    </div>
  );
}
