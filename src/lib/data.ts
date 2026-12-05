/**
 * Data layer.
 *
 * Returns sample data today. This is the only file to change when wiring
 * the Hedera contracts, the HCS records and the agent: views only call
 * these functions. Display texts for the sample rows live in `dict.ts`,
 * matched by position.
 */
import type {
  Acuerdo,
  Decision,
  Movimiento,
  PrecioReferencia,
  SaldoToken,
} from "./types";

export const esDemo = true;

const precios: PrecioReferencia[] = [
  { grano: "soya", precio: 371, fuente: "ANAPO", variacion: 1.4 },
  { grano: "maiz", precio: 214, fuente: "EMAPA", variacion: -0.6 },
  { grano: "trigo", precio: 398, fuente: "EMAPA", variacion: 0.2 },
];

const acuerdos: Acuerdo[] = [
  {
    id: "A-001",
    productor: "productor-001",
    casaInsumos: "rima",
    silo: "silo-pailon",
    monto: 3000,
    grano: "soya",
    toneladasReservadas: 9,
    fijado: 40,
    estado: "precio-fijado",
  },
  {
    id: "A-002",
    productor: "productor-014",
    casaInsumos: "rima",
    silo: "silo-pailon",
    monto: 1200,
    grano: "soya",
    toneladasReservadas: 3.6,
    fijado: 0,
    estado: "por-aprobar",
  },
  {
    id: "A-003",
    productor: "productor-007",
    casaInsumos: "rima",
    silo: "silo-okinawa",
    monto: 850,
    grano: "maiz",
    toneladasReservadas: 4.4,
    fijado: 100,
    estado: "entregado",
  },
  {
    id: "A-004",
    productor: "productor-021",
    casaInsumos: "rima",
    silo: "silo-pailon",
    monto: 5400,
    grano: "soya",
    toneladasReservadas: 16.3,
    fijado: 0,
    estado: "por-aprobar",
  },
];

const decisiones: Decision[] = [
  { id: "D-106", tipo: "fijacion", registro: "0.0.481516@1764842" },
  { id: "D-105", tipo: "precio", registro: "0.0.481515@1764790" },
  {
    id: "D-104",
    tipo: "cotizacion",
    registro: "0.0.481516@1764512",
    requiereFirma: true,
  },
  { id: "D-103", tipo: "espera", registro: "0.0.481516@1764377" },
  { id: "D-102", tipo: "rechazo", registro: "0.0.481516@1764031" },
];

const libro: Movimiento[] = [
  { id: "M-31", monto: 15 },
  { id: "M-30", monto: 0.4 },
  { id: "M-29", monto: -0.9 },
  { id: "M-28", monto: -1.6 },
  { id: "M-27", monto: 4.25 },
];

const saldos: Record<string, SaldoToken[]> = {
  "productor-001": [{ grano: "soya", toneladas: 0 }],
  rima: [
    { grano: "soya", toneladas: 0 },
    { grano: "maiz", toneladas: 4.4 },
  ],
  "silo-pailon": [{ grano: "soya", toneladas: 0 }],
};

/** Last season with and without the agent, per tonne. Sample values. */
const comparacion = {
  campania: "2025-2026",
  sinAgente: 352,
  conAgente: 381,
};

export const getPrecios = () => precios;
export const getPrecio = (grano: string) =>
  precios.find((p) => p.grano === grano) ?? precios[0];
/** Agreements, each with its position in the sample texts. */
export const getAcuerdos = () => acuerdos.map((a, indice) => ({ ...a, indice }));
export const getDecisiones = () => decisiones;
export const getLibro = () => libro;
export const getSaldos = (cuenta: string) => saldos[cuenta] ?? [];
export const getComparacion = () => comparacion;
