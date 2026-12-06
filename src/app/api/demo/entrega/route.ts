import { contratoDe, enviar, simular } from "@/agent/cadena";
import { mesaDePeticion } from "@/agent/acceso";
import { ErrorAgente } from "@/agent/config";
import { autorizado, cuerpo, noAutorizado, respuestaError } from "@/agent/http";
import { getCliente, hashCliente } from "@/lib/clientes";
import { aKg } from "@/lib/chain/lectura";
import { GRANO_ID } from "@/lib/chain/types";

export const maxDuration = 120;

/**
 * A delivery certified at the caller's desk. In real use the silo signs this
 * itself; here the SERVER signs as the silo (SILO_PRIVATE_KEY), so a judge
 * with only their own wallet can see a delivery. It acts on the session's own desk only.
 */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  try {
    const datos = await cuerpo(request);
    const { cliente, toneladas } = datos;
    if (typeof cliente !== "string" || typeof toneladas !== "number" || !(toneladas > 0) || toneladas > 1000) {
      throw new ErrorAgente("Se espera { cliente: string, toneladas: number } con toneladas entre 0 y 1000", 400);
    }
    const ficha = getCliente(cliente);
    if (!ficha) throw new ErrorAgente(`El cliente ${cliente} no está en el directorio`, 404);
    const mesa = await mesaDePeticion(request, datos);
    const silo = contratoDe("SILO_PRIVATE_KEY", mesa.trueque);
    const args = [hashCliente(cliente), GRANO_ID[ficha.grano], aKg(toneladas)];
    await simular(silo, "registrarEntrega", args);
    const { hash } = await enviar(silo, "registrarEntrega", args);
    return Response.json({ tx: hash });
  } catch (error) {
    return respuestaError(error);
  }
}
