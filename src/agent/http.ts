/**
 * Shared pieces of the agent's routes: who may call, and how errors look.
 */
import { ErrorAgente } from "./config";

export { autorizado } from "./acceso";

export const noAutorizado = () => Response.json({ error: "No autorizado" }, { status: 401 });

/** An error as JSON: the message, never a stack or a key. */
export function respuestaError(error: unknown) {
  if (error instanceof ErrorAgente) return Response.json({ error: error.message }, { status: error.estado });
  const e = error as { shortMessage?: string; message?: string };
  const mensaje = (e?.shortMessage ?? e?.message ?? "Error interno").slice(0, 200);
  return Response.json({ error: mensaje }, { status: 500 });
}

/** The JSON body of a request, or a 400. */
export async function cuerpo(request: Request): Promise<Record<string, unknown>> {
  try {
    const c = await request.json();
    if (c && typeof c === "object" && !Array.isArray(c)) return c as Record<string, unknown>;
  } catch {
    // fall through
  }
  throw new ErrorAgente("El cuerpo debe ser un objeto JSON", 400);
}

/** The JSON body if there is one, an empty object if not. */
export async function cuerpoOpcional(request: Request): Promise<Record<string, unknown>> {
  const texto = await request.text();
  if (!texto.trim()) return {};
  return cuerpo(new Request(request.url, { method: "POST", body: texto }));
}
