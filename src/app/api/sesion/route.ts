import { abrirSesion, cabeceraCookie, cuentaDeLectura, mensajeParaFirmar } from "@/agent/acceso";
import { ErrorAgente } from "@/agent/config";
import { cuerpo, respuestaError } from "@/agent/http";

/** Is there a session, and what to sign to start one. */
export async function GET(request: Request) {
  try {
    const cuenta = cuentaDeLectura(request);
    return Response.json(
      { activa: cuenta !== null, cuenta, mensaje: mensajeParaFirmar() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return respuestaError(error);
  }
}

/** Trades any wallet's signature for a 12 hour cookie. */
export async function POST(request: Request) {
  try {
    const { mensaje, firma } = await cuerpo(request);
    if (typeof mensaje !== "string" || typeof firma !== "string") {
      throw new ErrorAgente("Se espera { mensaje: string, firma: string }", 400);
    }
    const { valor, cuenta } = abrirSesion(mensaje, firma);
    return Response.json({ activa: true, cuenta }, { headers: { "Set-Cookie": cabeceraCookie(valor, request) } });
  } catch (error) {
    return respuestaError(error);
  }
}

/** Ends the session. */
export async function DELETE(request: Request) {
  return Response.json({ activa: false }, { headers: { "Set-Cookie": cabeceraCookie("", request, true) } });
}
