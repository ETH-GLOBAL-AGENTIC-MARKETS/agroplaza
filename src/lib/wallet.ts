"use client";

/**
 * The supplier signs with any browser EVM wallet (found through EIP-6963) on Hedera testnet.
 * Nothing here holds a key: the wallet asks the person and signs.
 */
import { BrowserProvider, Contract } from "ethers";
import { useSyncExternalStore } from "react";
import abi from "./chain/trueque.abi.json";
import { GRANO_ID, type Grano } from "./chain/types";

const CADENA = {
  chainId: "0x128", // 296
  chainName: "Hedera Testnet",
  rpcUrls: ["https://testnet.hashio.io/api"],
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  blockExplorerUrls: ["https://hashscan.io/testnet"],
};

/** Calls that touch tokens cannot be estimated on Hedera, so the limit is set by hand. */
const GAS = 1_500_000;

// The same one-line conversions as `chain/lectura.ts`, which cannot be imported
// here because it reads `process.env` and builds a provider.
const aKg = (toneladas: number) => BigInt(Math.round(toneladas * 1000));
const aMicroUsd = (usd: number) => BigInt(Math.round(usd * 1e6));

interface Ethereum {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?(evento: string, oyente: (...args: never[]) => void): void;
  removeListener?(evento: string, oyente: (...args: never[]) => void): void;
}

/** A wallet found in the browser (EIP-6963), or the legacy `window.ethereum`. */
export interface Opcion {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}
interface Encontrada extends Opcion {
  provider: Ethereum;
}

const LEGADA = "window.ethereum";
const encontradas = new Map<string, Encontrada>();
let escuchando = false;

function alAnunciar(evento: Event) {
  const { info, provider } = (evento as CustomEvent<{ info: Opcion; provider: Ethereum }>).detail ?? {};
  if (!info?.rdns || !provider) return;
  encontradas.set(info.rdns, { ...info, provider });
  poner({ opciones: lista() });
  // A wallet that announced late may be the one remembered from the last visit.
  void reconectar();
}

/** Start listening for wallets and ask the ones already there to announce themselves. */
function descubrir() {
  if (typeof window === "undefined") return;
  if (!escuchando) {
    escuchando = true;
    window.addEventListener("eip6963:announceProvider", alAnunciar);
  }
  window.dispatchEvent(new Event("eip6963:requestProvider"));
}

/** Wallets found. When nothing announces, `window.ethereum` stands in. */
function lista(): Encontrada[] {
  const anunciadas = [...encontradas.values()].filter((e) => e.rdns !== LEGADA);
  if (anunciadas.length > 0) return anunciadas;
  const legada = typeof window === "undefined"
    ? undefined
    : (window as unknown as { ethereum?: Ethereum & { isMetaMask?: boolean } }).ethereum;
  return legada
    ? [
        {
          uuid: LEGADA,
          rdns: LEGADA,
          name: legada.isMetaMask ? "MetaMask" : "Wallet",
          icon: "",
          provider: legada,
        },
      ]
    : [];
}

export type ClaseErrorBilletera =
  | "sin-billetera"
  | "rechazada"
  | "cuenta-equivocada"
  | "red"
  | "falla";

export class ErrorBilletera extends Error {
  constructor(
    readonly clase: ClaseErrorBilletera,
    /** What the contract or the wallet said, when it said something. */
    readonly detalle?: string,
  ) {
    super(clase);
  }
}

// ---- state shared by every component that shows the wallet

interface EstadoBilletera {
  cuenta: string | null;
  conectando: boolean;
  /** Several wallets were found and the person has to pick one. */
  eligiendo: boolean;
  opciones: Opcion[];
}

let estado: EstadoBilletera = { cuenta: null, conectando: false, eligiendo: false, opciones: [] };
const vacio: EstadoBilletera = estado;
/** The wallet the person connected; every call below goes through it. */
let elegida: Encontrada | null = null;
const oyentes = new Set<() => void>();

function poner(parcial: Partial<EstadoBilletera>) {
  estado = { ...estado, ...parcial };
  oyentes.forEach((oyente) => oyente());
}

const primera = (valor: unknown) =>
  Array.isArray(valor) && typeof valor[0] === "string" ? valor[0] : null;

/**
 * The page connects only when the person presses "connect". The wallet chosen
 * is remembered in this browser (its rdns, or "1" from before wallets were
 * chosen), so a reload keeps them in; "disconnect" forgets it.
 */
const RECORDAR = "agroplaza:billetera";
const recordada = (): string | null => {
  try {
    return window.localStorage.getItem(RECORDAR);
  } catch {
    return null;
  }
};
const recordar = (rdns: string | null) => {
  try {
    if (rdns) window.localStorage.setItem(RECORDAR, rdns);
    else window.localStorage.removeItem(RECORDAR);
  } catch {
    // storage is off: the connection lasts until the page reloads
  }
};

/** Make `e` the wallet in use and follow its account changes. */
function activar(e: Encontrada) {
  if (elegida && elegida !== e) elegida.provider.removeListener?.("accountsChanged", alCambiar);
  elegida = e;
  e.provider.on?.("accountsChanged", alCambiar);
}

/** After a reload: reconnect, without asking, to the wallet used last time. */
async function reconectar() {
  const rdns = recordada();
  if (!rdns || elegida || estado.cuenta) return;
  const todas = lista();
  const e = rdns === "1" ? todas[0] : todas.find((x) => x.rdns === rdns);
  if (!e) return;
  activar(e);
  try {
    const cuentas = await e.provider.request({ method: "eth_accounts" });
    poner({ cuenta: primera(cuentas) });
  } catch {
    // the wallet is locked or gone: the person can press connect
  }
}

function subscribe(oyente: () => void) {
  oyentes.add(oyente);
  if (oyentes.size === 1) {
    descubrir();
    poner({ opciones: lista() });
    void reconectar();
  }
  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0) elegida?.provider.removeListener?.("accountsChanged", alCambiar);
  };
}

function alCambiar(cuentas: unknown) {
  // The wallet reports its accounts whether or not the person connected here.
  if (!recordada()) return;
  poner({ cuenta: primera(cuentas) });
}

/** Leaves the wallet: the page forgets the account and the server session ends. */
export async function desconectar() {
  recordar(null);
  elegida?.provider.removeListener?.("accountsChanged", alCambiar);
  elegida = null;
  poner({ cuenta: null, eligiendo: false });
  try {
    await fetch("/api/session", { method: "DELETE", credentials: "same-origin" });
  } catch {
    // the cookie expires on its own
  }
}

const mismo = (a: string | null, b: string) => a !== null && a.toLowerCase() === b.toLowerCase();

/** The connected account. */
export function useBilletera() {
  const actual = useSyncExternalStore(
    subscribe,
    () => estado,
    () => vacio,
  );
  return {
    cuenta: actual.cuenta,
    conectando: actual.conectando,
    eligiendo: actual.eligiendo,
    opciones: actual.opciones as Opcion[],
    conectar,
    elegir: elegirBilletera,
    cancelarEleccion: () => poner({ eligiendo: false }),
  };
}

/** The wallet in use, or an error saying there is none. */
function proveedorActivo(): Ethereum {
  if (!elegida) throw new ErrorBilletera("sin-billetera");
  return elegida.provider;
}

function clasificar(falla: unknown): ErrorBilletera {
  if (falla instanceof ErrorBilletera) return falla;
  const e = falla as { code?: unknown; info?: { error?: { code?: unknown } }; reason?: unknown; shortMessage?: unknown };
  if (e?.code === "ACTION_REJECTED" || e?.code === 4001 || e?.info?.error?.code === 4001) {
    return new ErrorBilletera("rechazada");
  }
  if (e?.code === "NETWORK_ERROR") return new ErrorBilletera("red");
  const detalle =
    typeof e?.reason === "string" ? e.reason : typeof e?.shortMessage === "string" ? e.shortMessage : undefined;
  return new ErrorBilletera("falla", detalle);
}

async function asegurarRed(eth: Ethereum) {
  // Already there: ask the wallet for nothing more.
  const actual = await eth.request({ method: "eth_chainId" }).catch(() => null);
  if (typeof actual === "string" && Number(actual) === Number(CADENA.chainId)) return;
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CADENA.chainId }] });
  } catch (falla) {
    // 4902: the wallet does not know the chain yet.
    if ((falla as { code?: unknown })?.code === 4902) {
      await eth.request({ method: "wallet_addEthereumChain", params: [CADENA] });
    } else {
      throw falla;
    }
  }
}

/**
 * "Connect": with one wallet found, connect to it; with several, ask which
 * (see `elegir`); with none, say so.
 */
export async function conectar() {
  // One request at a time: a second one while the wallet's window is open confuses it.
  if (estado.conectando) return;
  descubrir();
  // Wallets answer the request in the same tick, but give slow ones a moment.
  await new Promise((r) => setTimeout(r, 120));
  const todas = lista();
  if (todas.length === 0) throw new ErrorBilletera("sin-billetera");
  if (todas.length > 1) {
    poner({ opciones: todas, eligiendo: true });
    return;
  }
  await conectarCon(todas[0]);
}

/** Connect to the wallet the person picked from the chooser. */
export async function elegirBilletera(rdns: string) {
  const e = lista().find((x) => x.rdns === rdns);
  if (!e) throw new ErrorBilletera("sin-billetera");
  await conectarCon(e);
}

async function conectarCon(e: Encontrada) {
  if (estado.conectando) return;
  poner({ conectando: true, eligiendo: false });
  try {
    const cuentas = await e.provider.request({ method: "eth_requestAccounts" });
    await asegurarRed(e.provider);
    activar(e);
    recordar(e.rdns);
    poner({ cuenta: primera(cuentas) });
  } catch (falla) {
    throw clasificar(falla);
  } finally {
    poner({ conectando: false });
  }
}

/** The desk a call goes to: its contract, and the wallet that owns it. */
export interface MesaFirma {
  proveedor: string;
  trueque: string;
}

/** The desk's contract with the owner's signer. Refuses any other account. */
async function contratoFirmado(mesa: MesaFirma) {
  const eth = proveedorActivo();
  await asegurarRed(eth);
  const proveedor = new BrowserProvider(eth);
  const firmante = await proveedor.getSigner();
  if (!mismo(await firmante.getAddress(), mesa.proveedor)) {
    throw new ErrorBilletera("cuenta-equivocada");
  }
  return new Contract(mesa.trueque, abi, firmante);
}

/** Where a signed call is: waiting for the wallet's signature, or for the network to confirm. */
export type FaseFirma = "firma" | "red" | null;
let faseFirma: FaseFirma = null;
const oyentesFase = new Set<() => void>();
function ponerFase(f: FaseFirma) {
  faseFirma = f;
  oyentesFase.forEach((o) => o());
}
export function useFaseFirma(): FaseFirma {
  return useSyncExternalStore(
    (o) => {
      oyentesFase.add(o);
      return () => {
        oyentesFase.delete(o);
      };
    },
    () => faseFirma,
    () => null,
  );
}

async function llamar(mesa: MesaFirma, funcion: string, args: unknown[]): Promise<string> {
  try {
    ponerFase("firma");
    const c = await contratoFirmado(mesa);
    const tx = await c[funcion](...args, { gasLimit: GAS });
    ponerFase("red");
    await tx.wait();
    return tx.hash as string;
  } catch (falla) {
    throw clasificar(falla);
  } finally {
    ponerFase(null);
  }
}

/** Each returns the transaction hash once the network has confirmed it. */
export const aprobar = (mesa: MesaFirma, id: number) => llamar(mesa, "aprobar", [id]);
export const rechazar = (mesa: MesaFirma, id: number) => llamar(mesa, "rechazar", [id]);
export const retirarUsd = (mesa: MesaFirma, usd: number) =>
  llamar(mesa, "retirarUsd", [aMicroUsd(usd)]);
export const retirarTokens = (mesa: MesaFirma, grano: Grano, toneladas: number) =>
  llamar(mesa, "retirarTokens", [GRANO_ID[grano], aKg(toneladas)]);

/** Record dollars the client paid in cash on a credit; they count as grain at today's price. */
export const registrarPago = (mesa: MesaFirma, id: number, usd: number) =>
  llamar(mesa, "registrarPago", [id, aMicroUsd(usd)]);

/** Sell a whole credit to the buyers' fund for dollars now. Cannot be undone. */
export const cederPromesa = (mesa: MesaFirma, id: number) => llamar(mesa, "cederPromesa", [id]);
/** Swap grain the desk holds for dollars from the fund, at the reference price. */
export const canjear = (mesa: MesaFirma, grano: Grano, toneladas: number) =>
  llamar(mesa, "canjear", [mesa.proveedor, GRANO_ID[grano], aKg(toneladas)]);

/** Sign a text with the supplier's wallet, to open a session with the server. */
export async function firmarMensaje(mesa: MesaFirma, mensaje: string): Promise<string> {
  try {
    const eth = proveedorActivo();
    const firmante = await new BrowserProvider(eth).getSigner();
    if (!mismo(await firmante.getAddress(), mesa.proveedor)) {
      throw new ErrorBilletera("cuenta-equivocada");
    }
    return await firmante.signMessage(mensaje);
  } catch (falla) {
    throw clasificar(falla);
  }
}
