/**
 * The agent's rules.
 *
 * Everything the agent decides in the app is computed here from visible
 * inputs, so anyone can repeat the sum. To connect the real agent, keep
 * these shapes and replace `pedirCupo` with the call to the agent service.
 */
import { media } from "./precios";
import type { Grano, Productor, Promesa, Punto } from "./types";

/** Safety margin on the promised grain, in case the price drops. */
export const MARGEN = 0.11;

/** Expected yield in tonnes per hectare. Sample assumptions, to be replaced by zone averages. */
export const RENDIMIENTO: Record<Grano, number> = {
  soya: 2.2,
  maiz: 3.5,
  trigo: 1.5,
};

/** Share of the expected harvest a producer may pledge: base, step per season delivered, ceiling. */
export const COMPROMETIBLE = { base: 0.3, porCampania: 0.05, techo: 0.5 };

/** Above this many tonnes a credit line waits for a human signature. */
export const TOPE_AUTONOMO = 50;

/**
 * Surcharge on the tonnes missing at the due date, when they roll to the next
 * campaign. Sample value. It is fixed when the promise is created, under a cap
 * written in the contract, and applies on its own.
 */
export const RECARGO = 0.08;

/** Tonnes that back a purchase, margin included. */
export function calcularToneladas(monto: number, precio: number) {
  return Math.round((monto / precio) * (1 + MARGEN) * 10) / 10;
}

/** Purchase value that a number of tonnes can back, margin included. */
export function montoPara(toneladas: number, precio: number) {
  return Math.floor((toneladas * precio) / (1 + MARGEN));
}

export interface Cupo {
  hectareas: number;
  grano: Grano;
  /** Expected harvest, in tonnes. */
  cosecha: number;
  /** Share of the harvest that may be pledged. */
  comprometible: number;
  /** Tonnes already pledged in open promises. */
  vigentes: number;
  /** Credit line, in tonnes. */
  toneladas: number;
  /** Credit line, in US dollars at today's reference price. */
  dolares: number;
  precio: number;
  /** A promise is past due: no new credit until it is settled. */
  bloqueado: boolean;
  requiereFirma: boolean;
}

/** The credit line for a producer, from visible inputs. */
export function calcularCupo(
  productor: Pick<Productor, "hectareas" | "grano" | "cumplidas">,
  promesas: Promesa[],
  precio: number,
): Cupo {
  const cosecha = productor.hectareas * RENDIMIENTO[productor.grano];
  const comprometible = Math.min(
    COMPROMETIBLE.base + COMPROMETIBLE.porCampania * productor.cumplidas,
    COMPROMETIBLE.techo,
  );
  const abiertas = promesas.filter((p) => p.estado !== "saldada");
  const vigentes = abiertas.reduce((suma, p) => suma + p.toneladas, 0);
  const bloqueado = abiertas.some((p) => p.estado === "vencida");
  const toneladas = bloqueado
    ? 0
    : Math.max(Math.round((cosecha * comprometible - vigentes) * 10) / 10, 0);

  return {
    hectareas: productor.hectareas,
    grano: productor.grano,
    cosecha: Math.round(cosecha * 10) / 10,
    comprometible,
    vigentes: Math.round(vigentes * 10) / 10,
    toneladas,
    dolares: montoPara(toneladas, precio),
    precio,
    bloqueado,
    requiereFirma: toneladas > TOPE_AUTONOMO,
  };
}

const palabras: { clave: Grano; palabras: string[] }[] = [
  { clave: "soya", palabras: ["soya", "soja", "soy"] },
  { clave: "maiz", palabras: ["maiz", "maíz", "corn", "maize"] },
  { clave: "trigo", palabras: ["trigo", "wheat"] },
];

export type RespuestaAgente =
  | { tipo: "cupo"; cupo: Cupo }
  | { tipo: "faltan-datos" };

/** Reads hectares and crop from a message and answers with a credit line. */
export async function pedirCupo(
  mensaje: string,
  perfil: Pick<Productor, "cumplidas">,
  promesas: Promesa[],
  precioDe: (grano: Grano) => number,
): Promise<RespuestaAgente> {
  await new Promise((resolve) => setTimeout(resolve, 700));

  const texto = mensaje.toLowerCase();
  const hectareas = Number(texto.match(/(\d{1,5})\s*(ha\b|hect)/)?.[1]);
  const grano = palabras.find((g) => g.palabras.some((p) => texto.includes(p)))?.clave;
  if (!hectareas || !grano) return { tipo: "faltan-datos" };

  return {
    tipo: "cupo",
    cupo: calcularCupo(
      { hectareas, grano, cumplidas: perfil.cumplidas },
      promesas,
      precioDe(grano),
    ),
  };
}

export type ConsultaCredito = "limpio" | "con-deuda" | "sin-respuesta";

/**
 * The credit check against the public registry of debts in execution.
 * Sample result today: a number ending in 999 comes back with a debt, one
 * ending in 000 gets no answer, any other is clean. The real query replaces
 * this function and must run on the server, so the number goes nowhere else.
 * The rule on top of it does not change: only an explicit clean answer lets
 * the line go ahead.
 */
export async function consultarCredito(documento: string): Promise<ConsultaCredito> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (documento.endsWith("999")) return "con-deuda";
  if (documento.endsWith("000")) return "sin-respuesta";
  return "limpio";
}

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

/** Where today's close stands against the lock rule. */
export function lecturaDeHoy(serie: Punto[]) {
  const i = serie.length - 1;
  const promedio = media(serie, i - 1, VENTANA);
  const distancia = (serie[i].chicago - promedio) / promedio;
  return {
    chicago: serie[i].chicago,
    promedio: Math.round(promedio * 10) / 10,
    distancia,
    fija: distancia >= UMBRAL,
  };
}

/**
 * The rule against selling everything at harvest, over the same series:
 * average of the locked closes versus the average close of the harvest
 * months (March to May) inside the series.
 */
export function comparar(serie: Punto[]) {
  const locks = fijaciones(serie);
  const cosecha = serie.filter((p) => {
    const mes = Number(p.fecha.slice(5, 7));
    return mes >= 3 && mes <= 5;
  });
  if (locks.length === 0 || cosecha.length === 0) return null;

  const promedio = (valores: number[]) =>
    valores.reduce((suma, v) => suma + v, 0) / valores.length;
  return {
    conAgente: Math.round(promedio(locks.map((l) => l.chicago)) * 10) / 10,
    sinAgente: Math.round(promedio(cosecha.map((p) => p.chicago)) * 10) / 10,
    tramos: locks.length,
  };
}
