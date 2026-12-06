import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acerca del proyecto",
  description: "Quién hizo ¿Tembló? SV, con qué tecnologías y cómo se construyó con Vibe Coding.",
};

const REPO = "https://github.com/ivylily012/temblo-sv";

const STACK = [
  ["Next.js 16 (App Router)", "Rutas, Server/Client Components, Route Handlers y streaming"],
  ["TypeScript", "Tipos para los datos de USGS y Open-Meteo"],
  ["Tailwind CSS v4", "Diseño responsive con la paleta añil y lava"],
  ["USGS FDSN API", "Catálogo oficial de sismos (sin API key)"],
  ["Open-Meteo", "Clima actual en epicentros y volcanes (sin API key)"],
  ["Vercel", "Despliegue continuo desde GitHub"],
];

// Página 100 % estática (Server Component sin datos): se prerenderiza en el build.
export default function AcercaPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-lava-600">Acerca</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">¿Por qué hice esta app?</h1>
        <p className="text-lg text-anil-800">
          Hola, soy <strong>Ivette Hernández</strong>, desarrolladora full stack junior de El Salvador 🇸🇻. Aquí, cuando
          tiembla, lo primero que hacemos es preguntar en el grupo de la familia: “¿sintieron?”. Quise hacer una app que
          respondiera eso en segundos, con datos oficiales y en nuestro idioma.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Con qué está hecha</h2>
        <dl className="divide-y divide-anil-100 rounded-2xl border border-anil-100 bg-white">
          {STACK.map(([nombre, uso]) => (
            <div key={nombre} className="grid gap-1 p-4 sm:grid-cols-[14rem_1fr]">
              <dt className="font-semibold">{nombre}</dt>
              <dd className="text-anil-700">{uso}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Hecha con Vibe Coding 🤖✨</h2>
        <p className="text-anil-800">
          Usé inteligencia artificial como copiloto: yo definí la idea, la arquitectura y las reglas; la IA generó borradores
          de código; y yo revisé, probé y corregí cada iteración (ESLint y el build de Next.js atraparon varios errores que la
          primera versión no veía). Todo el proceso, con los prompts y las decisiones, está documentado en el repositorio.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={REPO} target="_blank" rel="noreferrer" className="rounded-full bg-anil-950 px-5 py-2.5 font-semibold text-white hover:bg-anil-800">
            Ver el código en GitHub
          </a>
          <a
            href={`${REPO}/blob/main/VIBE_CODING.md`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-anil-200 px-5 py-2.5 font-semibold hover:bg-anil-50"
          >
            Leer la bitácora de Vibe Coding
          </a>
        </div>
      </section>

      <p className="rounded-2xl bg-lava-300/25 p-4 text-sm text-anil-900">
        <strong>Aviso:</strong> esta app es un proyecto educativo. Para alertas oficiales seguí a Protección Civil y al
        Ministerio de Medio Ambiente y Recursos Naturales (MARN).
      </p>
    </div>
  );
}
