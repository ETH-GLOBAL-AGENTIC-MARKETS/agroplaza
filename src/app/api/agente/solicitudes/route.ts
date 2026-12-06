import { solicitar } from "@/agent/agente";
import { ErrorAgente } from "@/agent/config";
import { autorizado, cuerpo, noAutorizado, respuestaError } from "@/agent/http";

export const maxDuration = 300;

/** A client asks for credit. The agent decides, acts on the network and records why. */
export async function POST(request: Request) {
  if (!autorizado(request)) return noAutorizado();
  try {
    const { cliente, montoUsd, plazoDias } = await cuerpo(request);
    if (typeof cliente !== "string" || typeof montoUsd !== "number" || typeof plazoDias !== "number") {
      throw new ErrorAgente("Se espera { cliente: string, montoUsd: number, plazoDias: number }", 400);
    }
    const { decisiones, error } = await solicitar({ cliente, montoUsd, plazoDias });
    return Response.json(error ? { decisiones, error } : { decisiones });
  } catch (error) {
    return respuestaError(error);
  }
}
