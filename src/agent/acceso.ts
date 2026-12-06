/**
 * Who may command the agent: demo mode, a bearer secret for scheduled jobs,
 * or a session cookie earned by signing a message with the supplier's wallet.
 *
 * Sessions are stateless: the text to sign and the cookie are HMACs made with
 * SESSION_SECRET, so nothing is stored on the server.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { verifyMessage } from "ethers";
import { despliegue } from "../lib/chain/lectura";
import { ErrorAgente, modoDemo } from "./config";

export const COOKIE = "agroplaza_sesion";
const VIGENCIA_MENSAJE = 5 * 60 * 1000;
export const VIGENCIA_COOKIE = 12 * 60 * 60;

function clave(): string {
  const c = process.env.SESSION_SECRET;
  if (!c) throw new ErrorAgente("Las sesiones no están activadas en este servidor", 503);
  return c;
}

const hmac = (texto: string) => createHmac("sha256", clave()).update(texto).digest("hex");

function iguales(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The text the supplier signs: it carries an expiry and a code only this server can make. */
export function mensajeParaFirmar(ahora = Date.now()): string {
  const vence = new Date(ahora + VIGENCIA_MENSAJE).toISOString();
  return `AgroPlaza: iniciar sesión como proveedor.\nExpira: ${vence}\nCódigo: ${hmac(`mensaje:${vence}`)}`;
}

/** Checks the code, the expiry and that the signature is the supplier's. Returns the cookie value. */
export function abrirSesion(mensaje: string, firma: string, ahora = Date.now()): string {
  const m = /^AgroPlaza: iniciar sesión como proveedor\.\nExpira: (\S+)\nCódigo: ([0-9a-f]{64})$/.exec(mensaje);
  if (!m || !iguales(hmac(`mensaje:${m[1]}`), m[2])) throw new ErrorAgente("Mensaje no válido", 400);
  if (!(Date.parse(m[1]) > ahora)) throw new ErrorAgente("El mensaje venció: pide otro", 400);
  let firmante: string;
  try {
    firmante = verifyMessage(mensaje, firma);
  } catch {
    throw new ErrorAgente("Firma no válida", 401);
  }
  if (firmante.toLowerCase() !== despliegue.cuentas.proveedor.evm.toLowerCase()) {
    throw new ErrorAgente("La firma no es de la cuenta del proveedor", 401);
  }
  const vence = Math.floor(ahora / 1000) + VIGENCIA_COOKIE;
  return `${vence}.${hmac(`cookie:${vence}`)}`;
}

function leerCookie(request: Request): string | null {
  const todas = request.headers.get("cookie") ?? "";
  for (const parte of todas.split(";")) {
    const [nombre, ...valor] = parte.trim().split("=");
    if (nombre === COOKIE) return valor.join("=");
  }
  return null;
}

/** True when the request carries a valid, unexpired session cookie. */
export function sesionActiva(request: Request, ahora = Date.now()): boolean {
  if (!process.env.SESSION_SECRET) return false;
  const valor = leerCookie(request);
  const m = valor && /^(\d+)\.([0-9a-f]{64})$/.exec(valor);
  if (!m) return false;
  return Number(m[1]) * 1000 > ahora && iguales(hmac(`cookie:${m[1]}`), m[2]);
}

/** The Origin header names this same host (needed with cookie auth, against cross-site posts). */
function mismoOrigen(request: Request): boolean {
  const origen = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origen || !host) return false;
  try {
    return new URL(origen).host === host;
  } catch {
    return false;
  }
}

/** POST routes: demo mode, the bearer secret, or a valid session with a same-origin request. */
export function autorizado(request: Request): boolean {
  if (modoDemo()) return true;
  const secreto = process.env.AGENT_API_SECRET;
  if (secreto && iguales(request.headers.get("authorization") ?? "", `Bearer ${secreto}`)) return true;
  return sesionActiva(request) && mismoOrigen(request);
}

export function cabeceraCookie(valor: string, request: Request, borrar = false): string {
  const seguro = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${borrar ? "" : valor}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${borrar ? 0 : VIGENCIA_COOKIE}${seguro ? "; Secure" : ""}`;
}
