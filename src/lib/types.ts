export type Grano = "soya" | "maiz" | "trigo";

export type EstadoAcuerdo =
  | "por-aprobar"
  | "activo"
  | "precio-fijado"
  | "entregado"
  | "saldo-pendiente";

export interface PrecioReferencia {
  grano: Grano;
  /** US dollars per tonne. */
  precio: number;
  fuente: string;
  variacion: number;
}

export interface Acuerdo {
  id: string;
  productor: string;
  casaInsumos: string;
  silo: string;
  /** Purchase value in US dollars. */
  monto: number;
  grano: Grano;
  toneladasReservadas: number;
  /** Share of the reserved grain whose price is already locked. */
  fijado: number;
  estado: EstadoAcuerdo;
}

export interface Decision {
  id: string;
  tipo: "cotizacion" | "fijacion" | "espera" | "rechazo" | "precio";
  /** HCS message or transaction identifier. */
  registro: string;
  requiereFirma?: boolean;
}

export interface Movimiento {
  id: string;
  /** Positive: income. Negative: cost. In US dollars. */
  monto: number;
}

export interface SaldoToken {
  grano: Grano;
  toneladas: number;
}
