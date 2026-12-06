import type { NextRequest } from "next/server";
import { leerEstado } from "@/lib/chain/lectura";
import type { EstadoChain } from "@/lib/chain/types";

/** The public RPC is rate limited, so concurrent readers share one read for a few seconds. */
const VIGENCIA = 5000;
/** A fresh read is for after an action; it still cannot be asked for more than this often. */
const MINIMO_FRESCO = 1500;
let guardado: { cuando: number; estado: Promise<EstadoChain> } | null = null;

/** The supplier's book as it stands on Hedera testnet. `?fresco=1` skips the cache. */
export async function GET(request: NextRequest) {
  const fresco = request.nextUrl.searchParams.has("fresco");
  let actual = guardado;
  if (!actual || Date.now() - actual.cuando > (fresco ? MINIMO_FRESCO : VIGENCIA)) {
    actual = guardado = { cuando: Date.now(), estado: leerEstado() };
  }
  try {
    return Response.json(await actual.estado, { headers: { "Cache-Control": "no-store" } });
  } catch {
    guardado = null;
    return Response.json({ error: "No se pudo leer la red" }, { status: 502 });
  }
}
