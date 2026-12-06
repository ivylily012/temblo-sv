"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ENLACES = [
  { href: "/", texto: "Inicio" },
  { href: "/sismos", texto: "Sismos" },
  { href: "/volcanes", texto: "Volcanes" },
  { href: "/mochila", texto: "Mi mochila" },
  { href: "/acerca", texto: "Acerca" },
];

// Client Component: necesita usePathname (para marcar la página activa)
// y useState (para abrir/cerrar el menú en el celular).
// Con Cache Components, usePathname en una ruta dinámica (/sismos/[id]) solo
// se conoce en la petición, así que el layout la envuelve en <Suspense> y
// usa <NavBarContenido ruta="" /> como fallback prerenderizado.
export default function NavBar() {
  return <NavBarContenido ruta={usePathname()} />;
}

export function NavBarContenido({ ruta }: { ruta: string }) {
  const [abierto, setAbierto] = useState(false);

  const activo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));

  return (
    <header className="sticky top-0 z-30 border-b border-anil-900/40 bg-anil-950 text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3" aria-label="Principal">
        <Link href="/" className="group flex items-center gap-2 text-lg font-bold" onClick={() => setAbierto(false)}>
          <span aria-hidden className="inline-block group-hover:motion-safe:animate-temblor">🫨</span>
          <span>
            ¿Tembló? <span className="text-lava-400">SV</span>
          </span>
        </Link>

        <button
          type="button"
          className="rounded-md p-2 md:hidden"
          aria-expanded={abierto}
          aria-controls="menu-principal"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setAbierto((a) => !a)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <ul
          id="menu-principal"
          className={`${abierto ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 bg-anil-950 px-4 pb-4 md:static md:flex md:flex-row md:gap-2 md:p-0`}
        >
          {ENLACES.map((e) => (
            <li key={e.href}>
              <Link
                href={e.href}
                onClick={() => setAbierto(false)}
                aria-current={activo(e.href) ? "page" : undefined}
                className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  activo(e.href) ? "bg-lava-500 text-anil-950" : "text-anil-100 hover:bg-anil-800"
                }`}
              >
                {e.texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
