/**
 * Who may command the agent: demo mode, a bearer secret for scheduled jobs,
 * or a session cookie earned by signing a message with the supplier's wallet.
 *
 * Sessions are stateless: the text to sign and the cookie are HMACs made with
 * SESSION_SECRET, so nothing is stored on the server.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { verifyMessage } from "ethers";
import { isAddress } from "ethers";
import { MESA_MUESTRA, mesaDe, type Mesa } from "../lib/chain/lectura";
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

/** Checks the code, the expiry and the signature. Any wallet may sign in. Returns the cookie value and the signer. */
export function abrirSesion(mensaje: string, firma: string, ahora = Date.now()): { valor: string; cuenta: string } {
  const m = /^AgroPlaza: iniciar sesión como proveedor\.\nExpira: (\S+)\nCódigo: ([0-9a-f]{64})$/.exec(mensaje);
  if (!m || !iguales(hmac(`mensaje:${m[1]}`), m[2])) throw new ErrorAgente("Mensaje no válido", 400);
  if (!(Date.parse(m[1]) > ahora)) throw new ErrorAgente("El mensaje venció: pide otro", 400);
  let cuenta: string;
  try {
    cuenta = verifyMessage(mensaje, firma).toLowerCase();
  } catch {
    throw new ErrorAgente("Firma no válida", 401);
  }
  const vence = Math.floor(ahora / 1000) + VIGENCIA_COOKIE;
  // The address is inside what the HMAC covers: changing it breaks the cookie.
  return { valor: `${vence}.${cuenta}.${hmac(`cookie:${vence}:${cuenta}`)}`, cuenta };
}

function leerCookie(request: Request): string | null {
  const todas = request.headers.get("cookie") ?? "";
  for (const parte of todas.split(";")) {
    const [nombre, ...valor] = parte.trim().split("=");
    if (nombre === COOKIE) return valor.join("=");
  }
  return null;
}

/** The wallet a valid, unexpired session cookie belongs to, or null. */
function cuentaDeCookie(request: Request, ahora = Date.now()): string | null {
  if (!process.env.SESSION_SECRET) return null;
  const valor = leerCookie(request);
  const m = valor && /^(\d+)\.(0x[0-9a-f]{40})\.([0-9a-f]{64})$/.exec(valor);
  if (!m) return null;
  if (!(Number(m[1]) * 1000 > ahora) || !iguales(hmac(`cookie:${m[1]}:${m[2]}`), m[3])) return null;
  return m[2];
}

/** True when the request carries a valid session cookie. */
export const sesionActiva = (request: Request, ahora = Date.now()) => cuentaDeCookie(request, ahora) !== null;

/** The session's wallet for a state-changing request: valid cookie and same-origin. Null otherwise. */
export function cuentaDeSesion(request: Request, ahora = Date.now()): string | null {
  return mismoOrigen(request) ? cuentaDeCookie(request, ahora) : null;
}

/** The wallet a read-only request's cookie names (no Origin needed: reads change nothing). */
export const cuentaDeLectura = cuentaDeCookie;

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
  return cuentaDeSesion(request) !== null;
}

export function cabeceraCookie(valor: string, request: Request, borrar = false): string {
  const seguro = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${borrar ? "" : valor}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${borrar ? 0 : VIGENCIA_COOKIE}${seguro ? "; Secure" : ""}`;
}

/** A wallet address from user input, or a 400. */
export function direccion(texto: unknown): string {
  if (typeof texto !== "string" || !isAddress(texto)) throw new ErrorAgente("`cuenta` debe ser una dirección 0x…", 400);
  return texto.toLowerCase();
}

/**
 * The desk a state-changing request acts on.
 *
 * - With a session: the session wallet's desk, never another. A body `cuenta` is ignored.
 * - With demo mode or the bearer secret and no session: the body or query `cuenta`, else the show desk.
 * - Otherwise: 401.
 */
export async function mesaDePeticion(request: Request, cuerpo?: Record<string, unknown>): Promise<Mesa> {
  const propia = cuentaDeSesion(request);
  if (propia) {
    const mesa = await mesaDe(propia);
    if (!mesa) throw new ErrorAgente("Tu wallet aún no tiene mesa. Ábrela primero.", 404);
    return mesa;
  }
  if (!autorizado(request)) throw new ErrorAgente("No autorizado", 401);
  const pedida = cuerpo?.cuenta ?? new URL(request.url).searchParams.get("cuenta");
  if (pedida === undefined || pedida === null || pedida === "") return MESA_MUESTRA;
  const mesa = await mesaDe(direccion(pedida));
  if (!mesa) throw new ErrorAgente("Esa wallet no tiene mesa.", 404);
  return mesa;
}

/** The desk a read-only request looks at: the wallet's own, or the show desk when it has none. */
export async function mesaDeLectura(request: Request): Promise<Mesa> {
  const texto = new URL(request.url).searchParams.get("cuenta");
  if (!texto) return MESA_MUESTRA;
  return (await mesaDe(direccion(texto))) ?? MESA_MUESTRA;
}
