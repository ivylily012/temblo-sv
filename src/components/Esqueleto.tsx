// Bloques grises animados que se muestran mientras cargan los datos.
export function EsqueletoTarjetas({ cantidad = 4 }: { cantidad?: number }) {
  return (
    <div className="grid gap-3" role="status" aria-label="Cargando sismos">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-2xl border border-anil-100 bg-white p-4">
          <div className="h-16 w-16 animate-pulse rounded-xl bg-anil-100" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-anil-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-anil-50" />
          </div>
        </div>
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

export function EsqueletoBloque({ alto = "h-32" }: { alto?: string }) {
  return <div className={`${alto} w-full animate-pulse rounded-2xl bg-anil-100`} role="status" aria-label="Cargando" />;
}
