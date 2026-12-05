/**
 * Grain prices.
 *
 * The series are Chicago futures closes (CBOT), converted to US dollars per
 * tonne. The agent's reference price is that close minus a freight discount
 * where one is documented.
 */
import snapshot from "./precios-snapshot.json";
import type { Grano, Mercado, PrecioReferencia, Punto } from "./types";

export const granos: Grano[] = ["soya", "maiz", "trigo"];

/** Front-month futures symbol and bushels per tonne for each grain. */
export const contratos: Record<Grano, { simbolo: string; bushels: number }> = {
  soya: { simbolo: "ZS=F", bushels: 36.74 },
  maiz: { simbolo: "ZC=F", bushels: 39.37 },
  trigo: { simbolo: "ZW=F", bushels: 36.74 },
};

/**
 * Freight discount from Chicago to a Santa Cruz price, in US dollars per tonne.
 * For soy, a Bolivian press report gives a logistics discount of 80 to 100
 * against Chicago; 90 is the midpoint. It is our estimate, not an official
 * quote. The others use the Chicago close as is.
 */
export const flete: Record<Grano, number> = { soya: 90, maiz: 0, trigo: 0 };

/** Where each number comes from. Shown under the chart. */
export const fuentes = {
  /** Quote page of the futures contract the closes are read from. */
  chicago: (grano: Grano) =>
    `https://finance.yahoo.com/quote/${encodeURIComponent(contratos[grano].simbolo)}`,
  /** Press report of the logistics discount between Chicago and Bolivia. */
  flete:
    "https://elpost.com.bo/2026/01/12/cae-el-precio-internacional-de-la-soya-pero-tendra-leve-impacto-en-el-agro-boliviano/",
};

export const precioLocal = (grano: Grano, chicago: number) =>
  Math.round((chicago - flete[grano]) * 10) / 10;

/** Real closes bundled with the app, used until a fresh series arrives. */
export const mercadoInicial: Mercado = {
  actualizado: snapshot.actualizado,
  vivo: false,
  series: Object.fromEntries(
    granos.map((g) => [
      g,
      (snapshot.series[g] as [string, number][]).map(
        ([fecha, chicago]): Punto => ({ fecha, chicago }),
      ),
    ]),
  ) as Record<Grano, Punto[]>,
};

/** Today's reference price for each grain. */
export function resumen(mercado: Mercado): PrecioReferencia[] {
  return granos.map((grano) => {
    const serie = mercado.series[grano];
    const ultimo = serie[serie.length - 1].chicago;
    const previo = serie[serie.length - 2]?.chicago ?? ultimo;
    return {
      grano,
      chicago: ultimo,
      precio: precioLocal(grano, ultimo),
      flete: flete[grano],
      variacion: Math.round(((ultimo - previo) / previo) * 1000) / 10,
    };
  });
}

/** Simple moving average of the closes ending at `indice`. */
export function media(serie: Punto[], indice: number, dias: number) {
  const desde = Math.max(0, indice - dias + 1);
  const tramo = serie.slice(desde, indice + 1);
  return tramo.reduce((suma, p) => suma + p.chicago, 0) / tramo.length;
}
