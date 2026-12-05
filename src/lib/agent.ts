/**
 * Conversation with the agent.
 *
 * Today it answers with a sample proposal computed in the browser.
 * To connect the real agent, replace `pedirPropuesta` with the call to the
 * agent service and keep the shape of the answer.
 */
import { getPrecio } from "./data";
import type { Grano } from "./types";

export interface Propuesta {
  producto: "barra" | "cuchilla" | "otro";
  monto: number;
  grano: Grano;
  precio: number;
  fuente: string;
  margen: number;
  toneladas: number;
}

export type RespuestaAgente =
  | { tipo: "propuesta"; propuesta: Propuesta }
  | { tipo: "texto" };

/** Safety margin on the reserved grain, in case the price drops. */
export const MARGEN = 0.11;

/** Tonnes that back a purchase, margin included. */
export function calcularToneladas(monto: number, precio: number) {
  return Math.round((monto / precio) * (1 + MARGEN) * 10) / 10;
}

const granos: { clave: Grano; palabras: string[] }[] = [
  { clave: "soya", palabras: ["soya", "soja", "soy"] },
  { clave: "maiz", palabras: ["maiz", "maíz", "corn", "maize"] },
  { clave: "trigo", palabras: ["trigo", "wheat"] },
];

function leerMonto(texto: string): number | null {
  const match = texto.replace(/[.,](?=\d{3})/g, "").match(/(\d{3,6})/);
  return match ? Number(match[1]) : null;
}

export async function pedirPropuesta(mensaje: string): Promise<RespuestaAgente> {
  await new Promise((resolve) => setTimeout(resolve, 700));

  const texto = mensaje.toLowerCase();
  if (texto.trim().length < 6) return { tipo: "texto" };

  const grano =
    granos.find((g) => g.palabras.some((p) => texto.includes(p)))?.clave ??
    "soya";
  const monto = leerMonto(texto) ?? 3000;
  const ref = getPrecio(grano);

  return {
    tipo: "propuesta",
    propuesta: {
      producto: /barra|cutter|bar\b/.test(texto)
        ? "barra"
        : /cuchilla|knife|knives/.test(texto)
          ? "cuchilla"
          : "otro",
      monto,
      grano,
      precio: ref.precio,
      fuente: ref.fuente,
      margen: MARGEN,
      toneladas: calcularToneladas(monto, ref.precio),
    },
  };
}
