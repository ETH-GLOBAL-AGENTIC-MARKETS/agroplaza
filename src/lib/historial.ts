/**
 * How a client has paid on this desk, read from the contract. The agent weighs
 * it when the client asks for more credit, and the screens show the same figures.
 */
import type { EstadoChain } from "./chain/types";

export interface Historial {
  /** Credits this client has had on the desk, open or closed. */
  creditos: number;
  abiertos: number;
  /** Paid in full. */
  saldados: number;
  /** Closed short: the shortfall rolled to the next campaign. */
  arrastrados: number;
  incumplidos: number;
  /** Open and past their due date. */
  vencidos: number;
  /** Tonnes of grain delivered through a silo. */
  granoToneladas: number;
  /** Dollars paid in cash, and the grain they counted for. */
  efectivoUsd: number;
  efectivoToneladas: number;
  /** Share of everything owed so far that has been covered, 0 to 1. Null with no credits. */
  cubierto: number | null;
}

const r = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

export function historialCliente(estado: EstadoChain, cliente: string): Historial {
  const suyas = estado.promesas.filter((p) => p.cliente === cliente);
  const cuenta = (e: string) => suyas.filter((p) => p.estado === e).length;
  const efectivoT = suyas.reduce((s, p) => s + (p.efectivoToneladas ?? 0), 0);
  const entregado = suyas.reduce((s, p) => s + p.entregadoToneladas, 0);
  const debido = suyas.reduce((s, p) => s + p.entregadoToneladas + p.pendienteToneladas, 0);
  return {
    creditos: suyas.length,
    abiertos: cuenta("vigente"),
    saldados: cuenta("saldada"),
    arrastrados: cuenta("arrastrada"),
    incumplidos: cuenta("incumplida"),
    vencidos: suyas.filter((p) => p.vencida).length,
    granoToneladas: r(entregado - efectivoT),
    efectivoUsd: r(suyas.reduce((s, p) => s + (p.efectivoUsd ?? 0), 0), 0),
    efectivoToneladas: r(efectivoT),
    cubierto: debido > 0 ? r(entregado / debido, 2) : null,
  };
}
