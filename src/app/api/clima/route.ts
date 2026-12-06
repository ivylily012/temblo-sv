import type { NextRequest } from "next/server";
import { obtenerClima } from "@/lib/clima";

// GET /api/clima?lat=13.69&lon=-89.21
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));

  const valido =
    sp.has("lat") && sp.has("lon") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

  if (!valido) {
    return Response.json({ error: "Enviá lat (-90 a 90) y lon (-180 a 180) válidos." }, { status: 400 });
  }

  try {
    const clima = await obtenerClima(lat, lon);
    return Response.json(clima, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "Error desconocido";
    return Response.json({ error: mensaje }, { status: 502 });
  }
}
