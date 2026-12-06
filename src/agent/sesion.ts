/**
 * State of one run: the book as read from the network, the market, what the
 * run has spent, and the decisions it has recorded.
 *
 * The numbers the hard rules use (exposure, free capital, concentration) are
 * computed here from the chain, never taken from the model.
 */
import type { Client } from "@hiero-ledger/sdk";
import { RENDIMIENTO } from "../lib/agent";
import { clientes, type ClienteFicha } from "../lib/clientes";
import { leerEstado, type Mesa } from "../lib/chain/lectura";
import { calcularLibro } from "../lib/exposicion";
import type { Decision, EstadoChain } from "../lib/chain/types";
import type { Grano, Mercado } from "../lib/types";
import { clienteAgente, contratoDe, escribirTema } from "./cadena";
import { leerMercado, tendencia } from "./mercado";

export interface Solicitud {
  cliente: string;
  montoUsd: number;
  plazoDias: number;
}

const DIA = 86_400_000;

/** Reference price on the network for a grain, if it is still valid. */
export function precioVigente(estado: EstadoChain, grano: Grano, ahora = Date.now()) {
  const p = estado.precios[grano];
  if (!p) return null;
  const edadDias = (ahora - Date.parse(p.fecha)) / DIA;
  return { usd: p.usd, edadDias: Math.round(edadDias * 10) / 10, vigente: edadDias <= 7 };
}

/** Expected harvest of a client in tonnes, from the yields in `lib/agent.ts`. */
export const cosechaEsperada = (c: ClienteFicha) => c.hectareas * RENDIMIENTO[c.grano];

export class Sesion {
  /** Contract transactions sent in this run. */
  txs = 0;
  /** Decisions recorded on the topic in this run, in order. */
  decisiones: Decision[] = [];
  /** Things the policy refused, for the log. */
  bloqueos: string[] = [];
  /** Set when a transaction's outcome is unknown: nothing else may run. */
  detenida = false;
  /** Policy blocks recorded on the topic in this run (at most 3). */
  bloqueadasRegistradas = 0;
  /** Records that could not be written to the topic. */
  fallosRegistro: string[] = [];
  readonly contrato;
  readonly hedera: Client = clienteAgente();
  private cola: Promise<unknown> = Promise.resolve();

  private constructor(
    readonly mesa: Mesa,
    public estado: EstadoChain,
    public mercado: Mercado,
    readonly solicitud?: Solicitud,
  ) {
    this.contrato = contratoDe("AGENT_PRIVATE_KEY", mesa.trueque);
  }

  /** Opens a run on one desk: every read and write of the run goes to that desk's contract and topic. */
  static async abrir(solicitud: Solicitud | undefined, mesa: Mesa) {
    const [estado, mercado] = await Promise.all([leerEstado(mesa), leerMercado()]);
    return new Sesion(mesa, estado, mercado, solicitud);
  }

  /** Capital out, capital left and concentration, as the screens compute them (pending proposals included). */
  get libro() {
    return calcularLibro(this.estado, (g) => this.estado.precios[g]?.usd ?? tendencia(this.mercado, g).referencia);
  }

  /** True once a credit has been granted or proposed in this run: one per request. */
  get concedido() {
    return this.decisiones.some(
      (d) => d.tipo === "credito" && d.montoUsd !== undefined && ["ejecuta", "recorta", "pide-firma"].includes(d.resultado),
    );
  }

  /** Writes a decision to the topic and keeps it. A failed write leaves the decision flagged, not lost. */
  async registrar(decision: Decision) {
    try {
      await escribirTema(this.hedera, this.mesa.tema, decision);
    } catch (error) {
      decision.sinRegistro = true;
      this.fallosRegistro.push(error instanceof Error ? error.message.slice(0, 200) : "error");
    }
    this.decisiones.push(decision);
  }

  /** The agent's cap, in kilograms. */
  get topeKg() {
    return Math.round(this.estado.parametros.topeAgenteToneladas * 1000);
  }

  /** Tools run one at a time: the model may ask for several at once, but the nonce and the exposure cannot race. */
  serializar<T>(tarea: () => Promise<T>): Promise<T> {
    const siguiente = this.cola.then(tarea, tarea);
    this.cola = siguiente.catch(() => undefined);
    return siguiente;
  }

  async refrescar() {
    this.estado = await leerEstado(this.mesa);
  }

  cerrar() {
    this.hedera.close();
  }
}

/** Replaces any client name in a text with its directory id: names never go on the network. */
export function sinNombres(texto: string): string {
  let t = texto;
  for (const c of clientes) t = t.replace(new RegExp(c.nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), c.id);
  return t;
}

/** Kilograms of grain a credit of `montoUsd` pledges at the price on the network, as the contract computes it. */
export function kgDeCredito(estado: EstadoChain, grano: Grano, montoUsd: number, margen: number): number {
  const px = estado.precios[grano]?.usd ?? 0;
  if (px <= 0) return 0;
  const monto = BigInt(Math.round(montoUsd * 1e6));
  const precio = BigInt(Math.round(px * 1e6));
  const bps = BigInt(Math.round(margen * 10_000));
  return Number((monto * (10_000n + bps) * 1000n) / (precio * 10_000n));
}
