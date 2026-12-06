"use client";

/**
 * The supplier signs with an EVM wallet (MetaMask) on Hedera testnet.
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

const ethereum = (): Ethereum | null =>
  typeof window === "undefined"
    ? null
    : ((window as unknown as { ethereum?: Ethereum }).ethereum ?? null);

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
}

let estado: EstadoBilletera = { cuenta: null, conectando: false };
const vacio: EstadoBilletera = { cuenta: null, conectando: false };
const oyentes = new Set<() => void>();

function poner(parcial: Partial<EstadoBilletera>) {
  estado = { ...estado, ...parcial };
  oyentes.forEach((oyente) => oyente());
}

const primera = (valor: unknown) =>
  Array.isArray(valor) && typeof valor[0] === "string" ? valor[0] : null;

/**
 * The page connects only when the person presses "connect". Having done so is
 * remembered in this browser, so a reload keeps them in; "disconnect" forgets it.
 */
const RECORDAR = "agroplaza:billetera";
const recordada = () => {
  try {
    return window.localStorage.getItem(RECORDAR) === "1";
  } catch {
    return false;
  }
};
const recordar = (si: boolean) => {
  try {
    if (si) window.localStorage.setItem(RECORDAR, "1");
    else window.localStorage.removeItem(RECORDAR);
  } catch {
    // storage is off: the connection lasts until the page reloads
  }
};

function subscribe(oyente: () => void) {
  oyentes.add(oyente);
  const eth = ethereum();
  if (oyentes.size === 1 && eth) {
    if (recordada()) {
      eth
        .request({ method: "eth_accounts" })
        .then((cuentas) => poner({ cuenta: primera(cuentas) }))
        .catch(() => undefined);
    }
    eth.on?.("accountsChanged", alCambiar);
  }
  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0) ethereum()?.removeListener?.("accountsChanged", alCambiar);
  };
}

function alCambiar(cuentas: unknown) {
  // The wallet reports its accounts whether or not the person connected here.
  if (!recordada()) return;
  poner({ cuenta: primera(cuentas) });
}

/** Leaves the wallet: the page forgets the account and the server session ends. */
export async function desconectar() {
  recordar(false);
  poner({ cuenta: null });
  try {
    await fetch("/api/sesion", { method: "DELETE", credentials: "same-origin" });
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
    conectar,
  };
}

export const hayBilletera = () => ethereum() !== null;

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

/** Ask the wallet for an account and move it to Hedera testnet. */
export async function conectar() {
  const eth = ethereum();
  if (!eth) throw new ErrorBilletera("sin-billetera");
  // One request at a time: a second one while the wallet's window is open confuses it.
  if (estado.conectando) return;
  poner({ conectando: true });
  try {
    const cuentas = await eth.request({ method: "eth_requestAccounts" });
    await asegurarRed(eth);
    recordar(true);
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
  const eth = ethereum();
  if (!eth) throw new ErrorBilletera("sin-billetera");
  await asegurarRed(eth);
  const proveedor = new BrowserProvider(eth);
  const firmante = await proveedor.getSigner();
  if (!mismo(await firmante.getAddress(), mesa.proveedor)) {
    throw new ErrorBilletera("cuenta-equivocada");
  }
  return new Contract(mesa.trueque, abi, firmante);
}

async function llamar(mesa: MesaFirma, funcion: string, args: unknown[]): Promise<string> {
  try {
    const c = await contratoFirmado(mesa);
    const tx = await c[funcion](...args, { gasLimit: GAS });
    await tx.wait();
    return tx.hash as string;
  } catch (falla) {
    throw clasificar(falla);
  }
}

/** Each returns the transaction hash once the network has confirmed it. */
export const aprobar = (mesa: MesaFirma, id: number) => llamar(mesa, "aprobar", [id]);
export const rechazar = (mesa: MesaFirma, id: number) => llamar(mesa, "rechazar", [id]);
export const retirarUsd = (mesa: MesaFirma, usd: number) =>
  llamar(mesa, "retirarUsd", [aMicroUsd(usd)]);
export const retirarTokens = (mesa: MesaFirma, grano: Grano, toneladas: number) =>
  llamar(mesa, "retirarTokens", [GRANO_ID[grano], aKg(toneladas)]);

/** Sell a whole credit to the buyers' fund for dollars now. Cannot be undone. */
export const cederPromesa = (mesa: MesaFirma, id: number) => llamar(mesa, "cederPromesa", [id]);
/** Swap grain the desk holds for dollars from the fund, at the reference price. */
export const canjear = (mesa: MesaFirma, grano: Grano, toneladas: number) =>
  llamar(mesa, "canjear", [mesa.proveedor, GRANO_ID[grano], aKg(toneladas)]);

/** Sign a text with the supplier's wallet, to open a session with the server. */
export async function firmarMensaje(mesa: MesaFirma, mensaje: string): Promise<string> {
  try {
    const eth = ethereum();
    if (!eth) throw new ErrorBilletera("sin-billetera");
    const firmante = await new BrowserProvider(eth).getSigner();
    if (!mismo(await firmante.getAddress(), mesa.proveedor)) {
      throw new ErrorBilletera("cuenta-equivocada");
    }
    return await firmante.signMessage(mensaje);
  } catch (falla) {
    throw clasificar(falla);
  }
}
