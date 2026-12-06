import type { NextRequest } from "next/server";
import { leerTema } from "@/agent/cadena";
import { respuestaError } from "@/agent/http";

/** Readers share one read of the mirror node for a moment. */
const VIGENCIA = 2000;
const guardado = new Map<number, { cuando: number; lectura: ReturnType<typeof leerTema> }>();

/** The agent's decisions as written on the HCS topic, newest first. */
export async function GET(request: NextRequest) {
  const pedido = Number(request.nextUrl.searchParams.get("limite") ?? 50);
  const limite = Number.isFinite(pedido) ? Math.min(Math.max(Math.round(pedido), 1), 100) : 50;
  try {
    let g = guardado.get(limite);
    if (!g || Date.now() - g.cuando > VIGENCIA) {
      g = { cuando: Date.now(), lectura: leerTema(limite) };
      guardado.set(limite, g);
      g.lectura.catch(() => guardado.delete(limite));
    }
    return Response.json({ decisiones: await g.lectura }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return respuestaError(error);
  }
}
