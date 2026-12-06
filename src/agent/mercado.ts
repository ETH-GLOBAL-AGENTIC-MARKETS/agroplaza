/**
 * Prices the agent reasons over: real Chicago closes, with the bundled
 * snapshot as a fallback. The reference price is the close less freight.
 */
import { contratos, granos, mercadoInicial, precioLocal } from "../lib/precios";
import type { Grano, Mercado, Punto } from "../lib/types";

const FUENTE = "https://query1.finance.yahoo.com/v8/finance/chart";

async function serieDe(grano: Grano): Promise<Punto[]> {
  const { simbolo, bushels } = contratos[grano];
  const respuesta = await fetch(`${FUENTE}/${encodeURIComponent(simbolo)}?range=1y&interval=1d`, {
    headers: { "User-Agent": "Mozilla/5.0" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!respuesta.ok) throw new Error(`${simbolo}: ${respuesta.status}`);
  const r = (await respuesta.json()).chart.result[0];
  const cierres: (number | null)[] = r.indicators.quote[0].close;
  return (r.timestamp as number[]).flatMap((t, i) =>
    cierres[i] == null
      ? []
      : [
          {
            fecha: new Date(t * 1000).toISOString().slice(0, 10),
            chicago: Math.round((cierres[i]! / 100) * bushels * 10) / 10,
          },
        ],
  );
}

/** Live closes when the source answers, the bundled ones otherwise. */
export async function leerMercado(): Promise<Mercado> {
  try {
    const series = await Promise.all(granos.map(serieDe));
    return {
      actualizado: series[0][series[0].length - 1].fecha,
      vivo: true,
      series: Object.fromEntries(granos.map((g, i) => [g, series[i]])) as Record<Grano, Punto[]>,
    };
  } catch {
    return mercadoInicial;
  }
}

const promedio = (serie: Punto[], dias: number) => {
  const t = serie.slice(-dias);
  return t.reduce((s, p) => s + p.chicago, 0) / t.length;
};
const redondear = (n: number) => Math.round(n * 10) / 10;

export interface Tendencia {
  /** Reference price today: last close less freight. */
  referencia: number;
  chicago: number;
  /** Averages of the closes, in the same units as `chicago`. */
  media30: number;
  media90: number;
  media365: number;
  /** Last close against its 90 day average, percent. */
  contraMedia90: number;
  /** Last close against 30 closes ago, percent. */
  cambio30: number;
}

export function tendencia(mercado: Mercado, grano: Grano): Tendencia {
  const serie = mercado.series[grano];
  const ultimo = serie[serie.length - 1].chicago;
  const hace30 = serie[Math.max(0, serie.length - 31)].chicago;
  const m90 = promedio(serie, 90);
  return {
    referencia: precioLocal(grano, ultimo),
    chicago: ultimo,
    media30: redondear(promedio(serie, 30)),
    media90: redondear(m90),
    media365: redondear(promedio(serie, 365)),
    contraMedia90: redondear(((ultimo - m90) / m90) * 100),
    cambio30: redondear(((ultimo - hace30) / hace30) * 100),
  };
}
