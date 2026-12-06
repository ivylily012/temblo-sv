import type { Metadata } from "next";
import ChecklistMochila from "@/components/ChecklistMochila";

export const metadata: Metadata = {
  title: "Mi mochila de emergencia",
  description: "Checklist interactivo para preparar tu mochila de emergencia ante sismos en El Salvador.",
};

export default function MochilaPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-lava-600">Prevenir es de valientes</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Mi mochila de emergencia 🎒</h1>
        <p className="max-w-2xl text-anil-700">
          Marcá lo que ya tenés listo. Tu progreso se guarda en este dispositivo, así podés ir completándola con calma.
        </p>
      </header>

      <ChecklistMochila />

      <aside className="rounded-2xl bg-anil-950 p-6 text-white">
        <h2 className="text-lg font-bold">Durante un sismo: agachate, cubrite y sujetate</h2>
        <p className="mt-2 text-anil-100">
          Alejate de ventanas, no uses elevadores y, cuando pase, salí con calma a un lugar abierto. En una emergencia llamá
          al <strong className="text-lava-400">911</strong>.
        </p>
      </aside>
    </div>
  );
}
