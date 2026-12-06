/**
 * The supplier's own numbers, the ones the agent optimises against.
 *
 * Sample values, invented for the demo. In production the supplier sets them.
 */
export const proveedor = {
  nombre: "Proveedor de ejemplo",
  /** Most money the supplier can have out on credit at once, in US dollars. */
  capitalParaCredito: 60_000,
  /** Largest share of that capital a single client may hold. */
  concentracionMaxima: 0.3,
  /** Gross margin on the goods sold. What a new sale earns. */
  margenBruto: 0.25,
  /** Shortest and longest credit term, in days. */
  plazoMinimoDias: 14,
  plazoMaximoDias: 240,
} as const;

/** What the agent is asked to maximise. Shown next to its decisions. */
export const objetivo =
  "Cobrar lo más posible en la campaña sin pasar el capital disponible ni concentrar la cartera en un cliente.";
