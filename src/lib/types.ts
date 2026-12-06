export type Grano = "soya" | "maiz" | "trigo";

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
