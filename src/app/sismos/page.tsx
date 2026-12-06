import type { Metadata } from "next";
import SismosExplorer from "@/components/SismosExplorer";

export const metadata: Metadata = {
  title: "Sismos recientes",
  description: "Explorá los sismos recientes en El Salvador y la costa del Pacífico con filtros por magnitud, periodo y lugar.",
};

// Server Component "cascarón": el encabezado se prerenderiza y el explorador
// interactivo (Client Component) se hidrata en el navegador.
export default function SismosPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-lava-600">Datos de USGS</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Sismos recientes en El Salvador</h1>
        <p className="max-w-2xl text-anil-700">
          Incluye la costa del Pacífico, donde ocurren la mayoría de los temblores que sentimos. La lista se actualiza sola
          cada 2 minutos.
        </p>
      </header>
      <SismosExplorer />
    </div>
  );
}
