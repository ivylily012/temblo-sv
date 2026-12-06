import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import NavBar, { NavBarContenido } from "@/components/NavBar";
import "./globals.css";

const NOMBRE = process.env.NEXT_PUBLIC_SITE_NAME ?? "¿Tembló? SV";

export const metadata: Metadata = {
  title: {
    default: `${NOMBRE} — Sismos en El Salvador en tiempo real`,
    template: `%s · ${NOMBRE}`,
  },
  description:
    "¿Sentiste que se movió el piso? Consultá los sismos recientes en El Salvador con datos de USGS, el clima en los volcanes y armá tu mochila de emergencia.",
};

export const viewport: Viewport = {
  themeColor: "#0d1230",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-SV" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<NavBarContenido ruta="" />}>
          <NavBar />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">{children}</main>
        <footer className="border-t border-anil-100 bg-white/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-anil-700 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Hecho con café y pupusas en El Salvador 🇸🇻 por{" "}
              <Link href="/acerca" className="font-semibold underline decoration-lava-500 underline-offset-4">
                Ivette Hernández
              </Link>
            </p>
            <p>
              Datos:{" "}
              <a className="underline" href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
                USGS
              </a>{" "}
              ·{" "}
              <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
