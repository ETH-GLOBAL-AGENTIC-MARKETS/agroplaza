/** Project name and links. Texts live in `dict.ts`. */
export const site = {
  name: "AgroPlaza",
  /** Explorer used to link transactions and messages. */
  explorer: "https://hashscan.io/testnet",
  /** Public repository. */
  repo: "https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza",
} as const;

/** The screens of the supplier's panel, in navigation order. */
export const paginas = [
  { key: "hoy", href: "/today", rutas: ["/today"] },
  { key: "creditos", href: "/credits", rutas: ["/credits"] },
  { key: "caja", href: "/cash", rutas: ["/cash"] },
  { key: "agente", href: "/agent", rutas: ["/agent"] },
] as const;

export type PaginaKey = (typeof paginas)[number]["key"];

/** Links to the explorer. */
export const enlaces = {
  tx: (hash: string) => `${site.explorer}/transaction/${hash}`,
  contrato: (id: string) => `${site.explorer}/contract/${id}`,
  token: (id: string) => `${site.explorer}/token/${id}`,
  tema: (id: string) => `${site.explorer}/topic/${id}`,
  cuenta: (id: string) => `${site.explorer}/account/${id}`,
};
