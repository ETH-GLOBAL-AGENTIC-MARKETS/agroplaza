import { cuentaDeSesion, direccion } from "@/agent/acceso";
import { ErrorAgente } from "@/agent/config";
import { autorizado, cuerpoOpcional, noAutorizado, respuestaError } from "@/agent/http";
import { crearMesa } from "@/agent/mesa";
import { mesaDe } from "@/lib/chain/lectura";

export const maxDuration = 300;

/** Opening a desk takes a minute and spends test funds: one at a time, whatever the agent is doing. */
let abriendo = false;

/** The desk of a wallet, or null when it has none. */
export async function GET(request: Request) {
  try {
    const cuenta = direccion(new URL(request.url).searchParams.get("cuenta"));
    return Response.json({ mesa: await mesaDe(cuenta) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return respuestaError(error);
  }
}

/** Opens the desk of the session's wallet. In demo mode or with the bearer secret and no session, the body's `cuenta`. */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  try {
    const cuenta = cuentaDeSesion(request) ?? direccion((await cuerpoOpcional(request)).cuenta);
    if (await mesaDe(cuenta)) throw new ErrorAgente("Esa wallet ya tiene una mesa.", 409);
    if (abriendo) throw new ErrorAgente("Se está abriendo otra mesa. Intenta en un momento.", 429);
    abriendo = true;
    try {
      return Response.json({ mesa: await crearMesa(cuenta) });
    } finally {
      abriendo = false;
    }
  } catch (error) {
    return respuestaError(error);
  }
}
