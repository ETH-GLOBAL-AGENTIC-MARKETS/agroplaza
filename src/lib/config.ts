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
  { key: "hoy", href: "/hoy", rutas: ["/hoy"] },
  { key: "creditos", href: "/cartera", rutas: ["/cartera", "/creditos", "/evaluar", "/silo"] },
  { key: "caja", href: "/caja", rutas: ["/caja"] },
  { key: "agente", href: "/agente", rutas: ["/agente"] },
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
