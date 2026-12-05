export type Grano = "soya" | "maiz" | "trigo";

export type EstadoPromesa = "vigente" | "precio-fijado" | "saldada" | "vencida";

/** One day of the price series. */
export interface Punto {
  /** ISO date, YYYY-MM-DD. */
  fecha: string;
  /** Chicago futures close, in US dollars per tonne. */
  chicago: number;
}

export interface Mercado {
  /** Date of the last close in the series. */
  actualizado: string;
  /** True when the series was just fetched; false when it is the bundled snapshot. */
  vivo: boolean;
  series: Record<Grano, Punto[]>;
}

export interface PrecioReferencia {
  grano: Grano;
  /** Reference price used by the agent, in US dollars per tonne. */
  precio: number;
  /** Chicago futures close, in US dollars per tonne. */
  chicago: number;
  /** Freight discount applied to get the reference price. */
  flete: number;
  /** Change against the previous close, in percent. */
  variacion: number;
}

export interface Productor {
  id: string;
  hectareas: number;
  grano: Grano;
  /** Seasons delivered in full on this network. */
  cumplidas: number;
}

/** A harvest promise: tonnes a producer owes a supplier for a purchase. */
export interface Promesa {
  id: string;
  productor: string;
  casaInsumos: string;
  /** Purchase value in US dollars. */
  monto: number;
  grano: Grano;
  toneladas: number;
  /** Share of the promised grain whose price is already locked. */
  fijado: number;
  estado: EstadoPromesa;
}

export interface Movimiento {
  id: string;
  /** Positive: income. Negative: cost. In US dollars. */
  monto: number;
}

/** A grain buyer and the digital dollars it holds in the buyers' fund. */
export interface Comprador {
  id: string;
  dolares: number;
}

export interface SaldoToken {
  grano: Grano;
  toneladas: number;
}
