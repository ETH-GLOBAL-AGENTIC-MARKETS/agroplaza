import { revisarLibro } from "@/agent/agente";
import { autorizado, noAutorizado, respuestaError } from "@/agent/http";

export const maxDuration = 300;

/** The periodic review: prices, locks, cessions, swaps and due dates. */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  try {
    const { decisiones, error } = await revisarLibro();
    return Response.json(error ? { decisiones, error } : { decisiones });
  } catch (error) {
    return respuestaError(error);
  }
}
