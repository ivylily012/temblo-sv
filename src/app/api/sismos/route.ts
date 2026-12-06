import type { NextRequest } from "next/server";
import { esPeriodo, obtenerSismos } from "@/lib/usgs";
import type { RespuestaSismos } from "@/lib/types";

// GET /api/sismos?periodo=semana&magMin=2.5&limite=100
// Route Handler que funciona como "backend for frontend": valida parámetros,
// llama a USGS y devuelve solo los campos que la interfaz necesita, ya en español.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const periodo = sp.get("periodo") ?? "semana";
  const magMin = Number(sp.get("magMin") ?? "2.5");
  const limite = Number(sp.get("limite") ?? "100");

  if (!esPeriodo(periodo)) {
    return Response.json({ error: "El periodo debe ser 'dia', 'semana' o 'mes'." }, { status: 400 });
  }
  if (!Number.isFinite(magMin) || magMin < 0 || magMin > 9) {
    return Response.json({ error: "magMin debe ser un número entre 0 y 9." }, { status: 400 });
  }
  if (!Number.isInteger(limite) || limite < 1 || limite > 200) {
    return Response.json({ error: "limite debe ser un entero entre 1 y 200." }, { status: 400 });
  }

  try {
    const sismos = await obtenerSismos({ periodo, magMin, limite });
    const cuerpo: RespuestaSismos = {
      actualizado: new Date().toISOString(),
      periodo,
      magMin,
      total: sismos.length,
      sismos,
    };
    return Response.json(cuerpo, {
      headers: {
        // La CDN puede reutilizar la respuesta 60 s y servirla "vieja" 2 min más
        // mientras se actualiza: protege a USGS y hace la app más rápida.
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "Error desconocido";
    return Response.json({ error: mensaje }, { status: 502 });
  }
}
