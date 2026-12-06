// Loading UI global: Next.js lo envuelve automáticamente en <Suspense>
// mientras se resuelve una página que todavía no tiene su propio loading.
export default function Cargando() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4" role="status">
      <span className="text-5xl motion-safe:animate-temblor" aria-hidden>
        🫨
      </span>
      <p className="font-medium text-anil-700">Midiendo la tierra…</p>
    </div>
  );
}
