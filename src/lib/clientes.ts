/**
 * The supplier's client directory.
 *
 * Sample clients: every name and number here is invented. In production this
 * is the supplier's private database. Only `hashCliente(id)` goes on the
 * network; names and identity numbers never do.
 */
import { keccak256, toUtf8Bytes } from "ethers";
import type { Grano } from "./types";

export type TipoCliente = "productor" | "contratista";

export interface ClienteFicha {
  id: string;
  nombre: string;
  tipo: TipoCliente;
  zona: string;
  grano: Grano;
  /** Hectares farmed (producer) or contracted to harvest this campaign (contractor). */
  hectareas: number;
  /** Campaigns settled in full with this supplier. */
  cumplidas: number;
  /** Campaigns with a shortfall that was rolled. */
  parciales: number;
  /** Years buying from this supplier. */
  antiguedad: number;
  /** Outcome of the public debt registry check. Simulated in the demo. */
  registroDeudas: "limpio" | "con-deuda" | "sin-respuesta";
  nota?: string;
}

export const clientes: ClienteFicha[] = [
  { id: "c-101", nombre: "Finca Los Tajibos", tipo: "productor", zona: "San Julián", grano: "soya", hectareas: 180, cumplidas: 4, parciales: 0, antiguedad: 6, registroDeudas: "limpio" },
  { id: "c-102", nombre: "Agropecuaria El Curichi", tipo: "productor", zona: "Cuatro Cañadas", grano: "soya", hectareas: 420, cumplidas: 3, parciales: 1, antiguedad: 5, registroDeudas: "limpio" },
  { id: "c-103", nombre: "Chacra Don Anselmo", tipo: "productor", zona: "San Pedro", grano: "maiz", hectareas: 60, cumplidas: 1, parciales: 0, antiguedad: 2, registroDeudas: "limpio" },
  { id: "c-104", nombre: "Cosechas del Norte", tipo: "contratista", zona: "Mineros", grano: "soya", hectareas: 900, cumplidas: 5, parciales: 0, antiguedad: 8, registroDeudas: "limpio", nota: "Cobra la cosecha en grano." },
  { id: "c-105", nombre: "Servicios Agrícolas Okinawa", tipo: "contratista", zona: "Okinawa", grano: "soya", hectareas: 350, cumplidas: 0, parciales: 0, antiguedad: 0, registroDeudas: "limpio", nota: "Cliente nuevo." },
  { id: "c-106", nombre: "Estancia La Enconada", tipo: "productor", zona: "Pailón", grano: "trigo", hectareas: 240, cumplidas: 2, parciales: 2, antiguedad: 4, registroDeudas: "limpio" },
  { id: "c-107", nombre: "Agro San Miguelito", tipo: "productor", zona: "San Julián", grano: "soya", hectareas: 95, cumplidas: 2, parciales: 0, antiguedad: 3, registroDeudas: "con-deuda" },
  { id: "c-108", nombre: "Finca El Recreo", tipo: "productor", zona: "Cuatro Cañadas", grano: "soya", hectareas: 130, cumplidas: 1, parciales: 0, antiguedad: 1, registroDeudas: "sin-respuesta" },
];

export const getCliente = (id: string) => clientes.find((c) => c.id === id);

/** The client id as written on the network. */
export const hashCliente = (id: string) => keccak256(toUtf8Bytes(`agroplaza:${id}`));

const porHash = new Map(clientes.map((c) => [hashCliente(c.id), c]));

export const clienteDeHash = (hash: string) => porHash.get(hash.toLowerCase()) ?? null;
