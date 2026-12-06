import { EsqueletoBloque } from "@/components/Esqueleto";

export default function CargandoDetalle() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando detalle del sismo">
      <div className="h-4 w-32 animate-pulse rounded bg-anil-100" />
      <EsqueletoBloque alto="h-40" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <EsqueletoBloque key={i} alto="h-20" />
        ))}
      </div>
      <EsqueletoBloque alto="h-80" />
    </div>
  );
}
