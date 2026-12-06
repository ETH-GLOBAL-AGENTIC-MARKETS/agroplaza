import type { NextRequest } from "next/server";
import { leerEstado } from "@/lib/chain/lectura";
import type { EstadoChain } from "@/lib/chain/types";

export const dynamic = "force-dynamic";

/** The public RPC is rate limited, so concurrent readers share one read for a few seconds. */
const VIGENCIA = 5000;
let guardado: { cuando: number; estado: Promise<EstadoChain> } | null = null;

/** The supplier's book as it stands on Hedera testnet. `?fresco=1` skips the cache. */
export async function GET(request: NextRequest) {
  const fresco = request.nextUrl.searchParams.has("fresco");
  if (fresco || !guardado || Date.now() - guardado.cuando > VIGENCIA) {
    guardado = { cuando: Date.now(), estado: leerEstado() };
  }
  try {
    return Response.json(await guardado.estado, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    guardado = null;
    return Response.json(
      { error: error instanceof Error ? error.message : "No se pudo leer la red" },
      { status: 502 },
    );
  }
}
