"use client";

import { useState } from "react";
import { useAlmacenLocal, useEnNavegador } from "@/hooks/useAlmacenLocal";

type Intensidad = "debil" | "moderado" | "fuerte";
type Registro = { sentido: boolean; intensidad?: Intensidad; guardado: string };
type Registros = Record<string, Registro>;

const VACIO: Registros = {};
const TEXTO_INTENSIDAD: Record<Intensidad, string> = {
  debil: "Apenas se sintió",
  moderado: "Se movieron las cosas",
  fuerte: "¡Me asusté!",
};

// Client Component: guarda en este dispositivo si sentiste el sismo.
// No se envía a ningún servidor (privacidad primero).
export default function LoSentiste({ id }: { id: string }) {
  const [registros, setRegistros] = useAlmacenLocal<Registros>("temblo-sv:sentidos", VACIO);
  const [eligiendo, setEligiendo] = useState(false);
  const enNavegador = useEnNavegador();
  const mio = registros[id];

  const guardar = (registro: Omit<Registro, "guardado">) => {
    setRegistros((r) => ({ ...r, [id]: { ...registro, guardado: new Date().toISOString() } }));
    setEligiendo(false);
  };

  if (!enNavegador) {
    return <div className="h-28 animate-pulse rounded-2xl bg-anil-100" aria-hidden />;
  }

  return (
    <div className="rounded-2xl border border-anil-100 bg-white p-5">
      <h2 className="font-bold">¿Lo sentiste?</h2>

      {mio && !eligiendo ? (
        <div className="mt-2 space-y-3">
          <p className="text-anil-800">
            {mio.sentido ? `Anotaste que sí lo sentiste: ${TEXTO_INTENSIDAD[mio.intensidad ?? "debil"]}.` : "Anotaste que no lo sentiste."}
          </p>
          <button type="button" onClick={() => setEligiendo(true)} className="text-sm font-semibold text-anil-600 underline">
            Cambiar mi respuesta
          </button>
        </div>
      ) : eligiendo ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(TEXTO_INTENSIDAD) as Intensidad[]).map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => guardar({ sentido: true, intensidad: i })}
              className="rounded-full bg-lava-500 px-4 py-2 text-sm font-semibold text-anil-950 hover:bg-lava-400"
            >
              {TEXTO_INTENSIDAD[i]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => guardar({ sentido: false })}
            className="rounded-full border border-anil-200 px-4 py-2 text-sm font-semibold hover:bg-anil-50"
          >
            No lo sentí
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEligiendo(true)}
            className="rounded-full bg-anil-950 px-4 py-2 text-sm font-semibold text-white hover:bg-anil-800"
          >
            Sí, lo sentí 🙋‍♀️
          </button>
          <button
            type="button"
            onClick={() => guardar({ sentido: false })}
            className="rounded-full border border-anil-200 px-4 py-2 text-sm font-semibold hover:bg-anil-50"
          >
            No lo sentí
          </button>
        </div>
      )}
      <p className="mt-3 text-xs text-anil-600">Tu respuesta se guarda solo en este dispositivo.</p>
    </div>
  );
}
