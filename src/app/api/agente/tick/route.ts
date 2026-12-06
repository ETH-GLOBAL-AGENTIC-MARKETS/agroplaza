import { mesaDePeticion } from "@/agent/acceso";
import { revisarLibro } from "@/agent/agente";
import { autorizado, cuerpoOpcional, noAutorizado, respuestaError } from "@/agent/http";

export const maxDuration = 300;

/** The periodic review of the caller's desk: prices, locks, cessions, swaps and due dates. */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  try {
    const mesa = await mesaDePeticion(request, await cuerpoOpcional(request));
    const { decisiones, error } = await revisarLibro(mesa);
    return Response.json(error ? { decisiones, error } : { decisiones });
  } catch (error) {
    return respuestaError(error);
  }
}
