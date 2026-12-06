import type { NextRequest } from "next/server";
import { mesaDeLectura } from "@/agent/acceso";
import { respuestaError } from "@/agent/http";
import { leerEstado } from "@/lib/chain/lectura";
import type { EstadoChain } from "@/lib/chain/types";

/** The public RPC is rate limited, so concurrent readers share one read for a few seconds. */
const VIGENCIA = 5000;
/** A fresh read is for after an action; it still cannot be asked for more than this often. */
const MINIMO_FRESCO = 1500;
const guardado = new Map<string, { cuando: number; estado: Promise<EstadoChain> }>();

/** A desk's book as it stands on Hedera testnet. `cuenta` picks the desk; none or unknown gives the show desk. `?fresco=1` skips the cache. */
export async function GET(request: NextRequest) {
  try {
    const mesa = await mesaDeLectura(request);
    const fresco = request.nextUrl.searchParams.has("fresco");
    let actual = guardado.get(mesa.trueque);
    if (!actual || Date.now() - actual.cuando > (fresco ? MINIMO_FRESCO : VIGENCIA)) {
      actual = { cuando: Date.now(), estado: leerEstado(mesa) };
      guardado.set(mesa.trueque, actual);
    }
    try {
      return Response.json(await actual.estado, { headers: { "Cache-Control": "no-store" } });
    } catch {
      guardado.delete(mesa.trueque);
      return Response.json({ error: "No se pudo leer la red" }, { status: 502 });
    }
  } catch (error) {
    return respuestaError(error);
  }
}
