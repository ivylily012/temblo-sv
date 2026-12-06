"use client"; // Los error boundaries tienen que ser Client Components

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorGeneral({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Aquí se conectaría un servicio como Sentry; por ahora lo dejamos en consola.
    console.error(error);
  }, [error]);

  // En producción Next.js oculta el mensaje real de los errores del servidor
  // (para no filtrar detalles internos) y solo envía un "digest".
  // Por eso mostramos un texto amigable y el código para soporte.
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : null;
  const mensaje = "No pudimos obtener los datos sísmicos en este momento. Puede ser algo temporal de USGS o de tu conexión.";

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-lava-300 bg-white p-8 text-center" role="alert">
      <p className="text-5xl motion-safe:animate-temblor" aria-hidden>
        😵‍💫
      </p>
      <h1 className="mt-4 text-2xl font-bold">Se nos movió el piso…</h1>
      <p className="mt-2 text-anil-700">{mensaje}</p>
      {digest && <p className="mt-2 font-mono text-xs text-anil-500">Código: {digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-lava-500 px-5 py-2.5 font-semibold text-anil-950 hover:bg-lava-400"
        >
          Intentar de nuevo
        </button>
        <Link href="/" className="rounded-full border border-anil-200 px-5 py-2.5 font-semibold hover:bg-anil-50">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
