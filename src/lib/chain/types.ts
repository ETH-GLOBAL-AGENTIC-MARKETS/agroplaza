/**
 * Shapes shared by the app, the agent and the chain reader.
 *
 * Shared contract between workstreams: do not change a field here without
 * updating every reader. Amounts are plain numbers: tonnes for grain, US
 * dollars for money, fractions (0.11 = 11%) for rates.
 */
import type { Grano } from "../types";

export type { Grano };

/** Grain ids used by the contract. */
export const GRANO_ID: Record<Grano, number> = { soya: 0, maiz: 1, trigo: 2 };
export const GRANO_DE_ID: Grano[] = ["soya", "maiz", "trigo"];

/** Limits written in the contract. The agent chooses inside them; nobody can leave them. */
export const LIMITES = {
  margen: [0.05, 0.15],
  recargoMaximo: 0.1,
  umbral: [0.7, 0.9],
  diasTempranoMaximo: 90,
  plazoMaximoDias: 400,
  arrastresMaximos: 1,
  vigenciaPrecioDias: 7,
} as const;

export type EstadoPromesaChain = "vigente" | "saldada" | "arrastrada" | "incumplida";

/** Terms of a promise. Chosen when it is opened; they never change. */
export interface Condiciones {
  /** Extra grain on top of the amount sold. Contract limits: 0.05 to 0.15. */
  margen: number;
  /** Surcharge on a rolled shortfall settled within `diasTemprano` of the due date. Up to 0.10. */
  recargoTemprano: number;
  /** Up to 90. */
  diasTemprano: number;
  /** Surcharge after that. Up to 0.10, never below the early one. */
  recargoTardio: number;
  /** Share delivered at the due date that keeps the credit line open. 0.70 to 0.90. */
  umbral: number;
}

export interface Fijacion {
  comprador: string;
  toneladas: number;
  precio: number;
}

export interface PromesaChain {
  id: number;
  /** Client id as stored on the network: keccak256 of the directory id. */
  clienteHash: string;
  /** Directory id, when the hash matches a known client. */
  cliente: string | null;
  /** Account that collects the grain: the supplier, or a buyer after a cession. */
  tenedor: string;
  cedida: boolean;
  grano: Grano;
  estado: EstadoPromesaChain;
  /** 0 for a promise born from a sale, 1 for a rolled shortfall. */
  arrastres: number;
  /** Id of the sale this promise comes from (itself if it is the original). */
  origen: number;
  baseToneladas: number;
  /** Owed today, surcharge included. */
  adeudadoToneladas: number;
  entregadoToneladas: number;
  /** Part of `entregadoToneladas` that was paid in cash, as grain at the price of that day. */
  efectivoToneladas: number;
  /** Dollars received in cash for this credit. */
  efectivoUsd: number;
  pendienteToneladas: number;
  fijadoToneladas: number;
  montoUsd: number;
  /** ISO date-time. */
  vence: string;
  vencida: boolean;
  /** Last moment the early surcharge applies. Only on rolled promises. */
  limiteTemprano: string | null;
  condiciones: Condiciones;
  fijaciones: Fijacion[];
}

export interface ClienteChain {
  hash: string;
  cliente: string | null;
  bloqueado: boolean;
  cumplidas: number;
  capacidadToneladas: number;
  abiertoToneladas: number;
}

export interface PropuestaChain {
  id: number;
  estado: "pendiente" | "aprobada" | "rechazada";
  fecha: string;
  funcion: "abrirPromesa" | "cederPromesa" | "canjear" | "fijarPrecio" | "desconocida";
  /** Decoded arguments, already converted to tonnes, dollars and fractions. */
  detalle: Record<string, string | number>;
}

export interface EstadoChain {
  leido: string;
  contrato: { evm: string; id: string };
  /** False on desks opened before cash payments existed: their contract cannot record one. */
  admiteEfectivo: boolean;
  tema: string | null;
  tokens: Record<Grano | "dolar", { evm: string; id: string }>;
  cuentas: Record<"proveedor" | "agente" | "silo" | "comprador", { evm: string; id: string }>;
  parametros: {
    topeAgenteToneladas: number;
    descuentoAnual: number;
    diasArrastre: number;
  };
  /** Reference price on the network, per grain. Null until the agent publishes one. */
  precios: Record<Grano, { usd: number; fecha: string } | null>;
  clientes: ClienteChain[];
  promesas: PromesaChain[];
  propuestas: PropuestaChain[];
  /** The supplier's balances inside the contract. */
  proveedor: { cajaUsd: number; grano: Record<Grano, number> };
  /** Buyers' fund. */
  fondo: { cuenta: string; libreUsd: number; reservadoUsd: number; grano: Record<Grano, number> }[];
}

export type TipoDecision =
  | "credito"
  /** How much grain a client may pledge. Carries `toneladas`, no amount. */
  | "capacidad"
  | "precio"
  | "fijar"
  | "ceder"
  | "canjear"
  | "resolver"
  | "esperar";

/**
 * `bloqueada`: the agent tried something its limits do not allow and the
 * guardrail stopped it. Nothing was sent.
 */
export type ResultadoDecision = "ejecuta" | "recorta" | "rechaza" | "pide-firma" | "espera" | "bloqueada";

/**
 * One decision of the agent. Written to the HCS topic as JSON, so it must stay
 * under 1,000 bytes: keep `motivo` to 280 characters.
 */
export interface Decision {
  /** Schema version. */
  v: 1;
  tipo: TipoDecision;
  resultado: ResultadoDecision;
  /** Directory id of the client, never a name or an identity number. */
  cliente?: string;
  promesa?: number;
  /** Proposal waiting for the supplier's signature. */
  propuesta?: number;
  /** True when the record could not be written to the topic. Never set on a record read back from it. */
  sinRegistro?: boolean;
  grano?: Grano;
  montoUsd?: number;
  toneladas?: number;
  condiciones?: Condiciones;
  /** Why, in one or two plain sentences. Spanish. */
  motivo: string;
  /** The same reason in English, when the agent gave one. */
  motivoEn?: string;
  /** Numbers the decision was made on. */
  datos?: Record<string, number>;
  /** EVM transaction hash of the action, if one was sent. */
  tx?: string;
  fecha: string;
}

/** A decision as read back from the topic. */
export interface DecisionRegistrada extends Decision {
  secuencia: number;
  /** Consensus timestamp, seconds.nanos. */
  consenso: string;
}
