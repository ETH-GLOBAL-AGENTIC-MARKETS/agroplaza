/**
 * Data layer.
 *
 * Returns sample accounts and promises today. This is the only file to
 * change when wiring the Hedera contracts and the HCS records: views only
 * call these functions. Prices are not here: they are real and come from
 * `mercado.ts`. Display texts for the sample rows live in `dict.ts`.
 */
import type { Comprador, Grano, Movimiento, Productor, Promesa, SaldoToken } from "./types";

export const esDemo = true;

const productores: Productor[] = [
  { id: "productor-001", hectareas: 60, grano: "soya", cumplidas: 2 },
  { id: "productor-007", hectareas: 40, grano: "maiz", cumplidas: 1 },
  { id: "productor-014", hectareas: 35, grano: "soya", cumplidas: 0 },
  { id: "productor-021", hectareas: 150, grano: "soya", cumplidas: 3 },
];

const promesas: Promesa[] = [
  {
    id: "P-001",
    productor: "productor-001",
    casaInsumos: "rima",
    monto: 3000,
    grano: "soya",
    toneladas: 9,
    fijado: 50,
    estado: "precio-fijado",
  },
  {
    id: "P-002",
    productor: "productor-014",
    casaInsumos: "rima",
    monto: 1200,
    grano: "soya",
    toneladas: 3.6,
    fijado: 0,
    estado: "vigente",
  },
  {
    id: "P-003",
    productor: "productor-007",
    casaInsumos: "rima",
    monto: 850,
    grano: "maiz",
    toneladas: 5.2,
    fijado: 100,
    estado: "saldada",
  },
  {
    id: "P-004",
    productor: "productor-021",
    casaInsumos: "rima",
    monto: 5400,
    grano: "soya",
    toneladas: 16.1,
    fijado: 0,
    estado: "vencida",
  },
];

/** The agent's ledger. Sample values; texts in `dict.ts` by position. */
const libro: Movimiento[] = [
  { id: "M-31", monto: 15 },
  { id: "M-30", monto: 0.4 },
  { id: "M-29", monto: -0.9 },
  { id: "M-28", monto: -1.6 },
  { id: "M-27", monto: 4.25 },
];

const saldos: Record<string, SaldoToken[]> = {
  "productor-001": [{ grano: "soya", toneladas: 4.5 }],
  rima: [
    { grano: "soya", toneladas: 0 },
    { grano: "maiz", toneladas: 5.2 },
  ],
  "aceitera-01": [{ grano: "soya", toneladas: 12.4 }],
};

/** The buyers' fund: digital dollars deposited to buy grain tokens. */
const fondo: Comprador[] = [
  { id: "aceitera-01", dolares: 25000 },
  { id: "exportador-02", dolares: 15000 },
];

export const getProductores = () => productores;
export const getProductor = (id: string) =>
  productores.find((p) => p.id === id) ?? productores[0];
export const getPromesas = () => promesas;
export const getPromesasDe = (productor: string) =>
  promesas.filter((p) => p.productor === productor);
export const getLibro = () => libro;
export const getSaldos = (cuenta: string) => saldos[cuenta] ?? [];
export const getFondo = () => fondo;
/** Grain held by the silos: one tonne for every token in circulation. */
export const getCustodia = (): SaldoToken[] => {
  const total = new Map<Grano, number>();
  for (const s of Object.values(saldos).flat())
    total.set(s.grano, (total.get(s.grano) ?? 0) + s.toneladas);
  return [...total]
    .filter(([, toneladas]) => toneladas > 0)
    .map(([grano, toneladas]) => ({ grano, toneladas: Math.round(toneladas * 10) / 10 }));
};
