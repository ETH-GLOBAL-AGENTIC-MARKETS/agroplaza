/**
 * Yield and pledge assumptions the agent reads (sample values), and the
 * price-lock rule that the market chart marks. The real decisions come from
 * the agent service.
 */
import { media } from "./precios";
import type { Grano, Punto } from "./types";

/** Expected yield in tonnes per hectare. Sample assumptions, to be replaced by zone averages. */
export const RENDIMIENTO: Record<Grano, number> = {
  soya: 2.2,
  maiz: 3.5,
  trigo: 1.5,
};

/** Share of the expected harvest a producer may pledge: base, step per season delivered, ceiling. */
export const COMPROMETIBLE = { base: 0.3, porCampania: 0.05, techo: 0.5 };

/** Days of the moving average the agent compares against. */
export const VENTANA = 20;
/** How far above that average a close must be for the agent to lock a tranche. */
export const UMBRAL = 0.03;
/** Trading days the agent waits between two locks. */
export const ESPERA = 30;
/** Share of the promised grain locked each time. */
export const TRAMO = 0.25;

export interface Fijacion {
  indice: number;
  fecha: string;
  chicago: number;
  promedio: number;
}

/**
 * The lock rule, applied to a real price series: lock a tranche when the
 * close is at least UMBRAL above its VENTANA-day average, no more often than
 * every ESPERA trading days, until the grain is fully locked.
 */
export function fijaciones(serie: Punto[]): Fijacion[] {
  const resultado: Fijacion[] = [];
  let ultima = -Infinity;
  const maximo = Math.round(1 / TRAMO);

  for (let i = VENTANA; i < serie.length && resultado.length < maximo; i++) {
    const promedio = media(serie, i - 1, VENTANA);
    if (i - ultima >= ESPERA && serie[i].chicago >= promedio * (1 + UMBRAL)) {
      resultado.push({
        indice: i,
        fecha: serie[i].fecha,
        chicago: serie[i].chicago,
        promedio: Math.round(promedio * 10) / 10,
      });
      ultima = i;
    }
  }
  return resultado;
}
