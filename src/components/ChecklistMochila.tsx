"use client";

import { useAlmacenLocal, useEnNavegador } from "@/hooks/useAlmacenLocal";

const CATEGORIAS: { titulo: string; emoji: string; items: { id: string; texto: string }[] }[] = [
  {
    titulo: "Agua y comida",
    emoji: "🥫",
    items: [
      { id: "agua", texto: "Agua: 1 galón por persona por día (para 3 días)" },
      { id: "comida", texto: "Comida enlatada o que no se arruine (y abrelatas)" },
      { id: "mascotas", texto: "Comida para las mascotas 🐶" },
    ],
  },
  {
    titulo: "Salud",
    emoji: "🩹",
    items: [
      { id: "botiquin", texto: "Botiquín de primeros auxilios" },
      { id: "medicinas", texto: "Medicinas que tomás todos los días" },
      { id: "higiene", texto: "Artículos de higiene y mascarillas" },
    ],
  },
  {
    titulo: "Herramientas",
    emoji: "🔦",
    items: [
      { id: "linterna", texto: "Linterna y baterías extra" },
      { id: "radio", texto: "Radio de baterías" },
      { id: "powerbank", texto: "Cargador portátil (power bank) cargado" },
      { id: "silbato", texto: "Silbato para pedir ayuda" },
      { id: "navaja", texto: "Navaja multiuso y cinta adhesiva" },
    ],
  },
  {
    titulo: "Documentos y dinero",
    emoji: "📄",
    items: [
      { id: "documentos", texto: "Copias de DUI y documentos en bolsa plástica" },
      { id: "efectivo", texto: "Efectivo en billetes pequeños" },
      { id: "contactos", texto: "Lista de contactos de emergencia en papel" },
    ],
  },
  {
    titulo: "Abrigo",
    emoji: "🧥",
    items: [
      { id: "ropa", texto: "Una muda de ropa y zapatos cerrados" },
      { id: "frazada", texto: "Frazada o manta térmica" },
    ],
  },
];

const TOTAL = CATEGORIAS.reduce((n, c) => n + c.items.length, 0);
const NINGUNO: string[] = [];

// Client Component: el progreso se guarda en localStorage para que no
// se pierda al cerrar la pestaña.
export default function ChecklistMochila() {
  const [marcados, setMarcados] = useAlmacenLocal<string[]>("temblo-sv:mochila", NINGUNO);
  const enNavegador = useEnNavegador();

  const alternar = (id: string) =>
    setMarcados((actual) => (actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id]));

  const listos = marcados.length;
  const porcentaje = Math.round((listos / TOTAL) * 100);
  const mensaje =
    porcentaje === 100
      ? "¡Mochila lista! Sos de las personas preparadas 💪"
      : porcentaje >= 50
        ? "¡Vas a medio camino, ánimo!"
        : "Empecemos poco a poco: cada cosa cuenta.";

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-10 rounded-2xl border border-anil-100 bg-white/95 p-5 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <p className="font-semibold">
            {enNavegador ? `${listos} de ${TOTAL} listos` : "Cargando tu progreso…"}
          </p>
          <button
            type="button"
            onClick={() => setMarcados([])}
            disabled={listos === 0}
            className="rounded-full border border-anil-200 px-3 py-1 text-sm font-medium hover:bg-anil-50 disabled:opacity-40"
          >
            Reiniciar
          </button>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full bg-anil-100"
          role="progressbar"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso de la mochila"
        >
          <div className="h-full rounded-full bg-lava-500 transition-all duration-500" style={{ width: `${porcentaje}%` }} />
        </div>
        <p className="mt-2 text-sm text-anil-700">{mensaje}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {CATEGORIAS.map((cat) => (
          <fieldset key={cat.titulo} className="rounded-2xl border border-anil-100 bg-white p-5">
            <legend className="px-1 text-lg font-bold">
              <span aria-hidden>{cat.emoji}</span> {cat.titulo}
            </legend>
            <ul className="mt-2 space-y-2">
              {cat.items.map((item) => {
                const hecho = marcados.includes(item.id);
                return (
                  <li key={item.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-anil-50">
                      <input
                        type="checkbox"
                        checked={hecho}
                        onChange={() => alternar(item.id)}
                        className="mt-1 h-5 w-5 accent-lava-500"
                      />
                      <span className={hecho ? "text-anil-500 line-through" : ""}>{item.texto}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>
    </div>
  );
}
