/** Project name and links. Texts live in `dict.ts`. */
export const site = {
  name: "AgroPlaza",
  /** Explorer used to link transactions and messages. */
  explorer: "https://hashscan.io/testnet",
  /** Public repository. */
  repo: "https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza",
} as const;

export const roles = [
  { key: "productor", href: "/productor" },
  { key: "insumos", href: "/insumos" },
  { key: "silo", href: "/silo" },
  { key: "comprador", href: "/comprador" },
  { key: "agente", href: "/agente" },
] as const;

export type RoleKey = (typeof roles)[number]["key"];
