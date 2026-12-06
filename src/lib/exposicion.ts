/**
 * How much of the supplier's capital is out on credit.
 *
 * One definition for the agent's hard rules and for the screens, so the
 * figure the supplier sees is the figure the agent enforces.
 */
import type { EstadoChain, Grano, PromesaChain } from "./chain/types";
import { proveedor } from "./proveedor";

/**
 * Dollars the supplier still has out on a promise it holds. A promise born
 * from a sale counts the sale value in proportion to what is still owed; a
 * rolled shortfall has no sale value, so it counts its grain at `precio`.
 */
export function exposicionUsd(p: PromesaChain, precio: (grano: Grano) => number): number {
  if (p.estado !== "vigente" || p.cedida) return 0;
  if (p.arrastres === 0 && p.adeudadoToneladas > 0) {
    return p.montoUsd * (p.pendienteToneladas / p.adeudadoToneladas);
  }
  return p.pendienteToneladas * precio(p.grano);
}

export interface Libro {
  /** Out on open credits. */
  expuestoUsd: number;
  /** Asked of the supplier in proposals not yet signed. Counted as used. */
  enFirmaUsd: number;
  /** Capital left after both. */
  libreUsd: number;
  /** Open credit plus pending proposals, by directory id. */
  porCliente: Record<string, number>;
  /** Open credit of clients outside the directory. Adds to the total only. */
  fueraDelLibroUsd: number;
}

const redondo = (n: number) => Math.round(n * 100) / 100;

/** `precio` values a rolled shortfall: pass the reference price for each grain. */
export function calcularLibro(estado: EstadoChain, precio: (grano: Grano) => number): Libro {
  const porCliente: Record<string, number> = {};
  let expuesto = 0;
  let enFirma = 0;
  let fuera = 0;

  for (const p of estado.promesas) {
    const e = exposicionUsd(p, precio);
    if (e <= 0) continue;
    expuesto += e;
    if (p.cliente) porCliente[p.cliente] = (porCliente[p.cliente] ?? 0) + e;
    else fuera += e;
  }

  for (const q of estado.propuestas) {
    if (q.estado !== "pendiente" || q.funcion !== "abrirPromesa") continue;
    const monto = Number(q.detalle.montoUsd) || 0;
    enFirma += monto;
    const cliente = String(q.detalle.cliente ?? "");
    if (cliente && !cliente.startsWith("0x")) porCliente[cliente] = (porCliente[cliente] ?? 0) + monto;
  }

  return {
    expuestoUsd: redondo(expuesto),
    enFirmaUsd: redondo(enFirma),
    libreUsd: redondo(Math.max(proveedor.capitalParaCredito - expuesto - enFirma, 0)),
    porCliente: Object.fromEntries(Object.entries(porCliente).map(([k, v]) => [k, redondo(v)])),
    fueraDelLibroUsd: redondo(fuera),
  };
}
