import { contratoDe, enviar, simular } from "@/agent/cadena";
import { ErrorAgente, modoDemo } from "@/agent/config";
import { autorizado, cuerpo, noAutorizado, respuestaError } from "@/agent/http";
import { getCliente, hashCliente } from "@/lib/clientes";
import { aKg } from "@/lib/chain/lectura";
import { GRANO_ID } from "@/lib/chain/types";

export const maxDuration = 120;

/** Demo: the silo certifies a delivery from a client, signed with the silo key. */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  // The silo signs with its own key in real use. This stand-in exists only where it is switched on.
  if (!modoDemo() && process.env.AGROPLAZA_SILO_DEMO !== "1") {
    return Response.json({ error: "La entrega de demostración está apagada" }, { status: 403 });
  }
  try {
    const { cliente, toneladas } = await cuerpo(request);
    if (typeof cliente !== "string" || typeof toneladas !== "number" || !(toneladas > 0) || toneladas > 1000) {
      throw new ErrorAgente("Se espera { cliente: string, toneladas: number } con toneladas entre 0 y 1000", 400);
    }
    const ficha = getCliente(cliente);
    if (!ficha) throw new ErrorAgente(`El cliente ${cliente} no está en el directorio`, 404);
    const silo = contratoDe("SILO_PRIVATE_KEY");
    const args = [hashCliente(cliente), GRANO_ID[ficha.grano], aKg(toneladas)];
    await simular(silo, "registrarEntrega", args);
    const { hash } = await enviar(silo, "registrarEntrega", args);
    return Response.json({ tx: hash });
  } catch (error) {
    return respuestaError(error);
  }
}
