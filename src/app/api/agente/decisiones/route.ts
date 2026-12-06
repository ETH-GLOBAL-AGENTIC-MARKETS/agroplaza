import type { NextRequest } from "next/server";
import { mesaDeLectura } from "@/agent/acceso";
import { leerTema } from "@/agent/cadena";
import { respuestaError } from "@/agent/http";

/** Readers share one read of the mirror node for a moment, per desk. */
const VIGENCIA = 2000;
const guardado = new Map<string, { cuando: number; lectura: ReturnType<typeof leerTema> }>();

/** The decisions written on a desk's HCS topic, newest first. `cuenta` picks the desk; none or unknown gives the show desk. */
export async function GET(request: NextRequest) {
  const pedido = Number(request.nextUrl.searchParams.get("limite") ?? 50);
  const limite = Number.isFinite(pedido) ? Math.min(Math.max(Math.round(pedido), 1), 100) : 50;
  try {
    const mesa = await mesaDeLectura(request);
    const clave = `${mesa.trueque}:${limite}`;
    let g = guardado.get(clave);
    if (!g || Date.now() - g.cuando > VIGENCIA) {
      g = { cuando: Date.now(), lectura: leerTema(mesa.tema, limite) };
      guardado.set(clave, g);
      g.lectura.catch(() => guardado.delete(clave));
    }
    return Response.json({ decisiones: await g.lectura }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return respuestaError(error);
  }
}
